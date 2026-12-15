import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  AdminAccessAction,
  BandLevelRecord,
  IELTSTopic,
  LearnerAccessStatus,
  LearnerProfile,
  QuickLearnerSummary,
  StageEvaluation,
  StageId,
  TopicProgress,
  WritingStageId,
} from './src/types.ts';
import {
  addMonthsToAccessExpiry,
  applyAdminAccessAction,
  computeEffectiveAccessStatus,
} from './src/utils/accessControl.ts';
import {
  doesScoresMeetTargetPass,
  evaluateAllTopicsBandMastery,
  getBandTierProfile,
  getMaxAllowedTargetBand,
  getMinCriterionScoreForTarget,
  getRequiredTopicsForLevel,
  normalizeIeltsBand,
} from './src/utils/bandRules.ts';
import {
  applyTeacherStageUpdate,
  getStageRank,
  hasMeaningfulLearnerProgress,
  mergeLearnerProfiles,
  mergeTopicProgress,
  repairLearnerConsistency,
} from './src/utils/progressMerge.ts';
import {
  buildSheetSummaryPayload,
  sheetRowToLearnerProfile,
} from './src/utils/sheetSync.ts';
import { BUILTIN_TOPICS } from './src/data/topics.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_VERCEL = Boolean(process.env.VERCEL);
const SOURCE_DATA_DIR = path.resolve(process.cwd(), 'data');
const SOURCE_DB_PATH = path.resolve(SOURCE_DATA_DIR, 'studio-db.json');
const DATA_DIR = IS_VERCEL ? '/tmp/ielts-studio-data' : SOURCE_DATA_DIR;
const DB_PATH = path.resolve(DATA_DIR, 'studio-db.json');

const OWNER_EMAIL = 'thompsonleee2@gmail.com';
const OWNER_NAME = 'Lê Quốc Thái';
const OWNER_SALT = 'lqt_ielts_studio_2026_salt';
const OWNER_HASH_HEX =
  '399939c8ca31fe3a6560d7cb9c4209b4436c0672d3d8763b3684f623498b7615511b437c7e1116be4954ea7bdc7fbee983a7502e5887bb278bfa09879e273058';

let cachedRuntimeSessionSecret = '';
function getSessionSecret(): string {
  const explicit = process.env.SESSION_SECRET?.trim().replace(/^["']|["']$/g, '');
  if (explicit) return explicit;

  const envMaterial = [
    process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, ''),
    process.env.VITE_GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, ''),
    process.env.OWNER_PASSCODE?.trim().replace(/^["']|["']$/g, ''),
    process.env.APPS_SCRIPT_WEBHOOK_URL?.trim(),
    process.env.VITE_APPS_SCRIPT_WEBHOOK_URL?.trim(),
  ].find((v) => Boolean(v && v !== 'MY_GEMINI_API_KEY'));

  if (envMaterial) {
    return crypto
      .createHmac('sha256', envMaterial)
      .update('lqt-ielts-owner-session-secret-v1')
      .digest('hex');
  }

  if (cachedRuntimeSessionSecret) {
    return cachedRuntimeSessionSecret;
  }

  const secretPath = path.resolve(DATA_DIR, '.owner-session-secret');
  try {
    if (fs.existsSync(secretPath)) {
      const existing = fs.readFileSync(secretPath, 'utf8').trim();
      if (existing.length >= 32) {
        cachedRuntimeSessionSecret = existing;
        return cachedRuntimeSessionSecret;
      }
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretPath, generated, { encoding: 'utf8', mode: 0o600 });
    cachedRuntimeSessionSecret = generated;
    return cachedRuntimeSessionSecret;
  } catch {
    cachedRuntimeSessionSecret = crypto.randomBytes(32).toString('hex');
    return cachedRuntimeSessionSecret;
  }
}

const revokedTokens = new Set<string>();

function getAppsScriptWebhookUrl(): string {
  return (
    process.env.APPS_SCRIPT_WEBHOOK_URL ||
    process.env.VITE_APPS_SCRIPT_WEBHOOK_URL ||
    ''
  ).trim();
}

function getFirebaseApiKey(): string {
  const envKey = (process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || '').trim();
  if (envKey) return envKey;
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as { apiKey?: string };
      return String(cfg.apiKey || '').trim();
    }
  } catch {
    // ignore missing firebase config
  }
  return '';
}

interface DeletedLearnerRecord {
  id: string;
  email: string;
  deletedAt: string;
}

interface StudioDatabase {
  learners: LearnerProfile[];
  deletedLearners?: DeletedLearnerRecord[];
  customTopics: IELTSTopic[];
}

function createInitialTopicProgress(
  topicId: string,
  approachId: string,
  progressResetAt?: string
): TopicProgress {
  return {
    topicId,
    selectedApproachId: approachId,
    stage00ACompleted: false,
    stage00B: {
      copiedToNotebook: false,
      flashcardStatus: {},
      flashcardsCompleted: false,
      quizPassed100: false,
      unmasteredIds: [],
      quizAttempts: 0,
    },
    unlockedStage: '00A',
    drafts: {},
    evaluations: {},
    evaluationHistory: [],
    ...(progressResetAt ? { progressResetAt } : {}),
  };
}

function buildFilledDemoLearner(createdAtOverride?: string): LearnerProfile {
  const now = new Date().toISOString();
  const createdAt = createdAtOverride || new Date(Date.now() - 86400000 * 5).toISOString();
  const t = (hoursAgo: number) => new Date(Date.now() - 3600000 * hoursAgo).toISOString();

  const flashcardStatus: Record<string, 'mastered'> = {};
  for (let i = 1; i <= 25; i++) {
    flashcardStatus[`ai-v${i}`] = 'mastered';
  }

  const draft01 =
    'In recent decades, the rapid proliferation of artificial intelligence and automation has reshaped the global labor market. Although this shift may trigger structural unemployment in the short term, I believe it is largely a positive development provided that governments prioritize workforce reskilling.';
  const draft02 =
    'Admittedly, fast adoption of automated systems can create noticeable disruption for low-skilled staff. When machines handle repetitive tasks with low cost, companies tend to phase out manual positions and make many traditional skills redundant. As a consequence, vulnerable employees earn less money, which widens the income gap. For example, in modern logistics hubs, automated sorting robots have replaced many human packers.';
  const draft03 =
    'Nevertheless, the long-term productivity benefits of artificial intelligence outweigh these transitional difficulties. By operating accurately around the clock, technology helps enterprises boost operational efficiency and improve workplace safety. With the financial resources saved, firms and policymakers can invest in workforce reskilling so employees move into high-value cognitive roles such as data analysis or system supervision. For instance, training subsidy schemes in Singapore have helped thousands of factory workers adapt to the digital economy.';
  const draft04 =
    'In conclusion, although automation inevitably shrinks certain traditional occupations in the immediate future, I still contend that it represents a positive step forward for the future of work, provided that society mitigates the adverse repercussions through continuous training networks.';
  const draft05 = `${draft01}\n\n${draft02}\n\n${draft03}\n\n${draft04}`;
  const draft06 =
    'In many nations, remote working enabled by digital technology is rapidly becoming a standard employment model. Although working from home can weaken spontaneous team bonding, I strongly believe that its advantages for productivity and work-life balance far outweigh these drawbacks.\n\n' +
    'On the one hand, prolonged remote arrangements may create communication barriers and social isolation for some employees. Because face-to-face interaction is replaced by scheduled video calls, colleagues have fewer casual exchanges to resolve misunderstandings quickly. As a result, new staff members may struggle to adapt to company culture and feel disconnected from team goals. For instance, several technology firms reported slower onboarding speeds when junior developers worked exclusively from home.\n\n' +
    'On the other hand, flexible telecommuting delivers substantial economic and personal benefits that surpass these challenges. By eliminating daily commuting hours, employees preserve mental energy and allocate more time to focused deep work and family care. Simultaneously, companies cut operating costs on office space and recruit diverse talent across geographic borders without relocation expenses. A clear illustration is that hybrid software companies frequently achieve higher staff retention alongside lower overhead expenditure.\n\n' +
    'In conclusion, while remote work requires deliberate digital communication practices to prevent isolation, its capacity to elevate worker autonomy and reduce operational burdens makes it a predominantly positive development.';

  const eval01: StageEvaluation = {
    stageId: '01',
    submittedAt: t(18),
    learnerText: draft01,
    wordCount: 44,
    scores: { tr: 6.5, cc: 6.5, lr: 7.0, gra: 6.5, overallBand: 6.5 },
    passed: true,
    peelLogicScore: {
      pointClear: true,
      abcChainScore: 8,
      exampleRelevant: true,
      linkStrong: true,
      logicCommentVi: 'Mở bài nêu lập trường cân bằng có điều kiện rõ ràng (provided that workforce reskilling is prioritized).',
    },
    summaryVi: 'Mở bài mạch lạc, sử dụng tốt các collocation mục tiêu (proliferation of, structural unemployment, workforce reskilling). Có thể nâng cấp động từ "I believe" thành "I maintain/contend" để trang trọng hơn.',
    criteriaFeedback: {
      trVi: 'Trả lời thẳng câu hỏi và thiết lập lập trường ngay trong câu thứ hai.',
      ccVi: 'Liên kết mượt giữa mệnh đề nhượng bộ Although và mệnh đề điều kiện provided that.',
      lrVi: 'Dùng chuẩn xác các cụm học thuật chủ đề AI & lao động.',
      graVi: 'Kiểm soát tốt câu phức; nên tránh lặp cấu trúc "I believe" ở mức Band 7.5+.',
    },
    errors: [
      {
        errorGroup: 'LR',
        wrongQuote: 'I believe it is largely a positive development',
        explanationVi: 'Cụm "I believe" đúng ngữ pháp nhưng hơi phổ thông nếu nhắm Band 7.5; ngoài ra "the global labor market" có thể nâng thành "labor markets worldwide" hoặc "employment landscapes".',
        correctedBand75: 'I contend that this transition constitutes a predominantly positive trajectory',
        improvementPrincipleVi: 'Thay động từ ý kiến quen thuộc (think/believe) bằng động từ học thuật (contend/maintain) và danh từ trừu tượng.',
      },
    ],
    modelUpgradeEn:
      'In recent decades, the relentless proliferation of artificial intelligence and automation has fundamentally restructured global employment landscapes. Although this transition may trigger short-term structural unemployment, I contend that it constitutes a predominantly positive trajectory provided governments prioritize continuous workforce reskilling.',
  };

  const eval02: StageEvaluation = {
    stageId: '02',
    submittedAt: t(14),
    learnerText: draft02,
    wordCount: 68,
    scores: { tr: 6.5, cc: 6.5, lr: 7.0, gra: 6.5, overallBand: 6.5 },
    passed: true,
    peelLogicScore: {
      pointClear: true,
      abcChainScore: 8,
      exampleRelevant: true,
      linkStrong: true,
      logicCommentVi: 'Chuỗi lập luận A (máy làm việc lặp lại) → B (doanh nghiệp loại bỏ vị trí thủ công) → C (nới rộng khoảng cách thu nhập) đầy đủ và logic.',
    },
    summaryVi: 'Đoạn Thân bài 01 thể hiện rõ cấu trúc PEEL và vận dụng tốt "repetitive tasks", "phase out", "widen the income gap". Cần tinh chỉnh một số diễn đạt còn hơi khẩu ngữ như "with low cost" và "earn less money".',
    criteriaFeedback: {
      trVi: 'Phát triển trọn vẹn mặt trái ngắn hạn với ví dụ thực tế về kho vận.',
      ccVi: 'Các từ nối When, As a consequence, For example đặt đúng nhịp.',
      lrVi: 'Có ý thức dùng collocation mục tiêu nhưng còn vài cụm hơi đời thường.',
      graVi: 'Cần thêm mệnh đề quan hệ hoặc phân từ để đa dạng hóa cấu trúc câu.',
    },
    errors: [
      {
        errorGroup: 'GRA',
        wrongQuote: 'Admittedly, fast adoption of automated systems',
        explanationVi: 'Thiếu mạo từ "the" trước cụm danh từ xác định "fast adoption of..."; đồng thời "fast" kém học thuật hơn "rapid".',
        correctedBand75: 'Admittedly, the rapid adoption of automated systems',
        improvementPrincipleVi: 'Luôn kiểm tra mạo từ "the" trước cấu trúc "N1 + of + N2" trong câu mở đoạn.',
      },
      {
        errorGroup: 'LR',
        wrongQuote: 'vulnerable employees earn less money, which widens the income gap',
        explanationVi: 'Cụm "earn less money" hơi văn nói và cụm "with low cost" ở câu trước chưa tự nhiên (nên dùng "at a fraction of the cost").',
        correctedBand75: 'vulnerable workers experience wage stagnation, thereby widening the income gap',
        improvementPrincipleVi: 'Tránh các cụm từ chung chung như "less money" hay "with low cost"; hãy dùng danh từ kinh tế chính xác (wage stagnation / at minimal cost).',
      },
    ],
    modelUpgradeEn:
      'Admittedly, the rapid adoption of automated systems can precipitate noticeable disruption for low-skilled personnel. When machines execute repetitive tasks at minimal cost, corporations routinely phase out manual roles and render traditional skill sets redundant. Consequently, vulnerable workers suffer wage stagnation, thereby widening the income gap. For instance, in modern logistics hubs, automated sorting belts have largely replaced human packers.',
  };

  const eval03: StageEvaluation = {
    stageId: '03',
    submittedAt: t(10),
    learnerText: draft03,
    wordCount: 77,
    scores: { tr: 7.0, cc: 7.0, lr: 7.0, gra: 7.0, overallBand: 7.0 },
    passed: true,
    peelLogicScore: {
      pointClear: true,
      abcChainScore: 9,
      exampleRelevant: true,
      linkStrong: true,
      logicCommentVi: 'Chuỗi A (vận hành chính xác 24/7) → B (tiết kiệm nguồn lực để tái đầu tư đào tạo) → C (chuyển dịch sang vai trò tư duy cao) rất thuyết phục.',
    },
    summaryVi: 'Tiến bộ rõ rệt ở Thân bài 02: từ vựng chính xác hơn hẳn ("operational efficiency", "high-value cognitive roles") và ví dụ Singapore sát thực tế.',
    criteriaFeedback: {
      trVi: 'Ý chính sâu sắc, giải thích cơ chế tái phân bổ nguồn lực hợp lý.',
      ccVi: 'Liên kết mượt nhờ "Nevertheless", "By operating...", "With the financial resources saved".',
      lrVi: 'Dùng tự nhiên các collocation mục tiêu Band 7.0–7.5.',
      graVi: 'Câu phức sử dụng cụm phân từ rút gọn "With the financial resources saved" rất tốt; chỉ cần tinh gọn một vài cụm.',
    },
    errors: [
      {
        errorGroup: 'CC',
        wrongQuote: 'so employees move into high-value cognitive roles',
        explanationVi: 'Liên từ "so" hơi đơn giản về mặt văn phong học thuật so với phần còn lại của đoạn.',
        correctedBand75: 'enabling displaced employees to transition into high-value cognitive roles',
        improvementPrincipleVi: 'Nâng cấp mệnh đề chỉ kết quả với "so" thành cụm V-ing (thereby enabling / allowing...) để đạt Band 7.5+.',
      },
    ],
    modelUpgradeEn:
      'Nevertheless, the long-term productivity dividends of artificial intelligence far outweigh these transitional hurdles. By operating round the clock with minimal error, intelligent technology helps enterprises elevate operational efficiency and workplace safety. Reinvesting these saved resources into targeted workforce reskilling enables displaced employees to transition into high-value cognitive roles such as data auditing. Illustrative of this is Singapore’s training subsidy model, which has empowered thousands of factory workers to thrive in the digital economy.',
  };

  const eval04: StageEvaluation = {
    stageId: '04',
    submittedAt: t(7),
    learnerText: draft04,
    wordCount: 41,
    scores: { tr: 7.0, cc: 7.0, lr: 7.5, gra: 7.0, overallBand: 7.0 },
    passed: true,
    peelLogicScore: {
      pointClear: true,
      abcChainScore: 9,
      exampleRelevant: true,
      linkStrong: true,
      logicCommentVi: 'Kết luận tóm gọn đúng tinh thần cân bằng có điều kiện và nhất quán với Mở bài.',
    },
    summaryVi: 'Kết luận súc tích, sử dụng tốt "mitigates the adverse repercussions" và cấu trúc nhượng bộ + điều kiện.',
    criteriaFeedback: {
      trVi: 'Khẳng định lại lập trường rõ ràng, không đưa ý mới.',
      ccVi: 'Cấu trúc "In conclusion, although..., provided that..." đóng bài rất gọn.',
      lrVi: 'Vốn từ học thuật chính xác, tránh lặp từ với Mở bài.',
      graVi: 'Câu phức hai tầng kiểm soát tốt; có thể bỏ chữ "still" thừa tính khẩu ngữ.',
    },
    errors: [
      {
        errorGroup: 'LR',
        wrongQuote: 'I still contend that it represents a positive step forward',
        explanationVi: 'Từ "still" đi với "contend" hơi dư và cụm "step forward" có thể nâng thành "trajectory / evolution".',
        correctedBand75: 'I maintain that it represents a predominantly constructive trajectory',
        improvementPrincipleVi: 'Giữ câu kết luận trang trọng bằng cách loại bỏ phó từ thừa và dùng danh từ học thuật chính xác.',
      },
    ],
    modelUpgradeEn:
      'In conclusion, although automation inevitably contracts certain manual occupations in the near term, I maintain that it represents a constructive trajectory for the future of work, provided stakeholders mitigate adverse repercussions through lifelong learning networks.',
  };

  const eval05: StageEvaluation = {
    stageId: '05',
    submittedAt: t(4),
    learnerText: draft05,
    wordCount: 230,
    scores: { tr: 7.0, cc: 7.5, lr: 7.5, gra: 7.0, overallBand: 7.5 },
    passed: true,
    peelLogicScore: {
      pointClear: true,
      abcChainScore: 9,
      exampleRelevant: true,
      linkStrong: true,
      logicCommentVi: 'Bài hoàn chỉnh 4 đoạn liên kết chặt chẽ, giữ xuyên suốt mạch lập luận PEEL + A → B → C từ Mở bài tới Kết luận.',
    },
    summaryVi: 'Bài viết ghép hoàn chỉnh đạt Band 7.5 tham khảo: bố cục 4 đoạn cân đối, mạch lập luận nhân–quả rõ ràng và vận dụng trên 8 collocation mục tiêu.',
    criteriaFeedback: {
      trVi: 'Độ dài và chiều sâu phân tích đáp ứng tốt yêu cầu đề bài Opinion.',
      ccVi: 'Chuyển đoạn mượt từ thừa nhận rủi ro (Admittedly) sang lập luận trọng tâm (Nevertheless).',
      lrVi: 'Từ vựng học thuật đa dạng, ít lặp từ.',
      graVi: 'Đa dạng cấu trúc câu phức điều kiện và nhượng bộ; còn 1–2 chỗ có thể gọt sắc hơn để hướng tới Band 8.0.',
    },
    errors: [
      {
        errorGroup: 'Logic A→B→C',
        wrongQuote: 'companies tend to phase out manual positions and make many traditional skills redundant',
        explanationVi: 'Có thể dùng cấu trúc nhân–quả rõ hơn ("thereby rendering traditional skills redundant") để nối liền mắt xích A → B → C.',
        correctedBand75: 'corporations routinely phase out manual roles, thereby rendering traditional skills redundant',
        improvementPrincipleVi: 'Dùng cụm phân từ "thereby + V-ing" để thể hiện quan hệ nhân–quả trực tiếp giữa B và C.',
      },
    ],
    modelUpgradeEn:
      'Overall, the essay demonstrates solid Band 7.5 control. Polishing minor phrasing ("with low cost" -> "at minimal cost", "so employees move" -> "thereby enabling employees to transition") elevates the prose smoothly toward Band 8.0.',
  };

  const eval06: StageEvaluation = {
    stageId: '06',
    submittedAt: t(2),
    learnerText: draft06,
    wordCount: 252,
    scores: { tr: 7.5, cc: 7.5, lr: 7.5, gra: 7.5, overallBand: 7.5 },
    passed: true,
    peelLogicScore: {
      pointClear: true,
      abcChainScore: 9,
      exampleRelevant: true,
      linkStrong: true,
      logicCommentVi: 'Vận dụng xuất sắc khung PEEL + A → B → C sang hoàn toàn đề mới (Remote Working) mà không cần dàn ý tiếng Việt.',
    },
    summaryVi: 'Bài tự viết độc lập đạt chuẩn Band 7.5 toàn diện trên cả 4 tiêu chí! Bạn đã chuyển hóa thành công tư duy PEEL sang chủ đề mới với ví dụ thực tế và từ vựng tự nhiên.',
    criteriaFeedback: {
      trVi: 'Trả lời trực diện câu hỏi Advantages outweigh Disadvantages với lập trường xuyên suốt và ví dụ cụ thể.',
      ccVi: 'Phân tách 4 đoạn chuẩn mực, các câu chủ đề và câu chốt đoạn liên kết chặt chẽ.',
      lrVi: 'Sử dụng linh hoạt các cụm tự nhiên như "spontaneous team bonding", "cut operating costs", "staff retention", "overhead expenditure".',
      graVi: 'Cấu trúc câu đa dạng, kiểm soát tốt thì và sự hòa hợp chủ–vị suốt 252 từ.',
    },
    errors: [
      {
        errorGroup: 'LR',
        wrongQuote: 'A clear illustration is that hybrid software companies frequently achieve',
        explanationVi: 'Diễn đạt đúng nhưng có thể tinh gọn hơn bằng "Illustrative of this is the experience of hybrid software firms, which frequently achieve..." để tiệm cận Band 8.0.',
        correctedBand75: 'Illustrative of this is the success of hybrid software firms in achieving higher staff retention',
        improvementPrincipleVi: 'Thử đảo ngữ học thuật "Illustrative of this is..." thay cho "A clear illustration is that..." ở bài viết độc lập.',
      },
    ],
    modelUpgradeEn: draft06.replace(
      'A clear illustration is that hybrid software companies frequently achieve higher staff retention alongside lower overhead expenditure.',
      'Illustrative of this is the success of hybrid software firms, which consistently achieve higher staff retention alongside substantially lower overhead expenditure.'
    ),
  };

  return {
    id: 'learner-demo-thanh-nam',
    fullName: 'Nguyễn Thành Nam',
    email: 'thanhnam.demo@gmail.com',
    dob: '2004-05-14',
    currentBand: 6.5,
    targetBand: 7.5,
    isDemo: true,
    accessStatus: 'active',
    expiresAt: addMonthsToAccessExpiry(undefined, 12),
    grantedMonths: 12,
    createdAt,
    lastActiveAt: now,
    activeTopicId: 'topic-ai-automation',
    levelHistory: [
      {
        fromBand: 5.0,
        toBand: 6.5,
        tierKey: '6.0-6.5',
        completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        stage08ScorePercent: 93,
        completedTopics: [
          {
            topicId: 't2-pos-neg',
            questionTypeVi: 'Positive or Negative Development (Opinion)',
            titleVi: 'Thiết bị tiện lợi & Đồ ăn chế biến sẵn thay đổi thói quen',
            examSourceVi: 'Đề thi thật IDP / British Council · 01/2025 (IELTS-Blog)',
            achievedBand: 6.5,
          },
          {
            topicId: 't2-agree-disagree',
            questionTypeVi: 'Agree or Disagree (Opinion)',
            titleVi: 'Tuần làm việc 4 ngày & Kỳ nghỉ cuối tuần 3 ngày',
            examSourceVi: 'Đề thi thật IDP / British Council · 22/03/2025 (IELTS-Blog)',
            achievedBand: 6.5,
          },
          {
            topicId: 't2-discuss-both',
            questionTypeVi: 'Discuss Both Views and Give Your Opinion',
            titleVi: 'Phân lớp theo học lực hay Dạy chung mọi trình độ?',
            examSourceVi: 'Đề thi thật IELTS · 08/2025 (HowToDoIELTS)',
            achievedBand: 6.5,
          },
          {
            topicId: 't2-adv-disadv',
            questionTypeVi: 'Advantages Outweigh Disadvantages',
            titleVi: 'Du học đại học ở nước ngoài thay vì học trong nước',
            examSourceVi: 'Đề thi thật IDP / British Council · 15/11/2025 (IELTS-Blog)',
            achievedBand: 6.5,
          },
          {
            topicId: 't2-cause-sol',
            questionTypeVi: 'Causes & Solutions',
            titleVi: 'Tỷ lệ tái chế rác thải hộ gia đình còn thấp',
            examSourceVi: 'Đề thi thật IELTS · 28/12/2024 (IELTS-Blog)',
            achievedBand: 6.5,
          },
        ],
      },
    ],
    topicProgress: {
      'topic-ai-automation': {
        topicId: 'topic-ai-automation',
        selectedApproachId: 'approach-balanced',
        stage00ACompleted: true,
        stage00B: {
          copiedToNotebook: true,
          flashcardStatus,
          flashcardsCompleted: true,
          quizPassed100: true,
          unmasteredIds: [],
          quizAttempts: 1,
        },
        unlockedStage: '08',
        drafts: {
          '01': draft01,
          '02': draft02,
          '03': draft03,
          '04': draft04,
          '05': draft05,
          '06': draft06,
        },
        stage06Brainstorm: {
          intro:
            'Bối cảnh: Làm việc từ xa nhờ công nghệ số trở thành xu hướng phổ biến. Lập trường: Dù làm giảm gắn kết tự nhiên, lợi ích về năng suất và cân bằng cuộc sống vượt trội hơn.',
          body1:
            '(P) Rào cản giao tiếp & cô lập. (A) Trao đổi qua lịch họp trực tuyến thay thế tương tác trực tiếp → (B) Ít cơ hội hỏi nhanh & hiểu nhầm văn hóa nhóm → (C) Nhân sự mới chậm hòa nhập. Ví dụ: Junior developer mất nhiều thời gian làm quen dự án khi làm ở nhà hoàn toàn.',
          body2:
            '(P) Lợi ích kinh tế & tự chủ cá nhân. (A) Bỏ thời gian di chuyển & văn phòng cố định → (B) Nhân viên giữ năng lượng cho deep work, công ty cắt chi phí vận hành & tuyển nhân tài toàn cầu → (C) Tỷ lệ giữ chân nhân sự cao hơn. Ví dụ: Các hãng phần mềm hybrid.',
          conclusion:
            'Tóm lại: Cần quy trình giao tiếp số chủ động để tránh cô lập, nhưng tổng thể làm việc từ xa vẫn là xu hướng tích cực giúp nâng quyền tự chủ và tối ưu vận hành.',
        },
        evaluations: {
          '01': eval01,
          '02': eval02,
          '03': eval03,
          '04': eval04,
          '05': eval05,
          '06': eval06,
        },
        evaluationHistory: [eval01, eval02, eval03, eval04, eval05, eval06],
        stage07Report: {
          generatedAt: t(1),
          overallSummaryVi:
            'Học viên Nguyễn Thành Nam đã hoàn thành xuất sắc toàn bộ lộ trình từ Giai đoạn 01 (Band 6.5) lên tới bài Tự viết độc lập Giai đoạn 06 (Band 7.5), đạt đúng mục tiêu Band 7.5 đề ra. Tư duy PEEL và chuỗi lập luận nhân–quả A → B → C được giữ vững khi chuyển sang đề bài mới.',
          strengthsVi: [
            'Làm chủ 25/25 từ vựng & collocation mục tiêu và vận dụng tự nhiên vào bối cảnh câu.',
            'Chuỗi giải thích A → B → C rõ ràng, không nhảy cóc ý ở cả hai đoạn Thân bài.',
            'Tự viết độc lập ở Giai đoạn 06 đạt độ dài chuẩn (252 từ) và giữ vững lập trường từ đầu đến cuối.',
          ],
          nextPrioritiesVi: [
            'Thay các cụm khẩu ngữ còn sót ("earn less money", "with low cost") bằng thuật ngữ kinh tế học thuật.',
            'Tăng tần suất sử dụng mệnh đề phân từ "thereby + V-ing" thay cho liên từ đơn "so".',
            'Luyện cấu trúc đảo ngữ nhẹ và danh từ hóa (nominalization) để hướng lên mốc Band 8.0.',
          ],
          table1Errors: [
            {
              stt: 1,
              stageLabel: 'Giai đoạn 01',
              errorCategory: 'LR',
              studentQuote: 'I believe it is largely a positive development',
              rootCauseVi: 'Động từ ý kiến "I believe" còn phổ thông ở ngưỡng Band 7.5+.',
            },
            {
              stt: 2,
              stageLabel: 'Giai đoạn 02',
              errorCategory: 'GRA',
              studentQuote: 'Admittedly, fast adoption of automated systems',
              rootCauseVi: 'Thiếu mạo từ "the" trước cụm danh từ xác định "N + of + N" và dùng tính từ "fast" kém trang trọng.',
            },
            {
              stt: 3,
              stageLabel: 'Giai đoạn 02',
              errorCategory: 'LR',
              studentQuote: 'vulnerable employees earn less money, which widens the income gap',
              rootCauseVi: 'Cụm "earn less money" mang sắc thái văn nói, chưa đạt độ chính xác từ vựng C1.',
            },
            {
              stt: 4,
              stageLabel: 'Giai đoạn 03',
              errorCategory: 'CC',
              studentQuote: 'so employees move into high-value cognitive roles',
              rootCauseVi: 'Liên từ "so" tạo mạch nối đơn giản, bỏ lỡ cơ hội dùng mệnh đề phân từ nâng điểm GRA & CC.',
            },
            {
              stt: 5,
              stageLabel: 'Giai đoạn 04',
              errorCategory: 'LR',
              studentQuote: 'I still contend that it represents a positive step forward',
              rootCauseVi: 'Phó từ "still" hơi thừa khi đi cùng "contend" và cụm "step forward" chưa thật sự học thuật.',
            },
            {
              stt: 6,
              stageLabel: 'Giai đoạn 06',
              errorCategory: 'LR',
              studentQuote: 'A clear illustration is that hybrid software companies frequently achieve',
              rootCauseVi: 'Mẫu đưa ví dụ còn quen thuộc; có thể nâng cấp bằng cấu trúc đảo ngữ trang trọng.',
            },
          ],
          table2Upgrades: [
            {
              stt: 1,
              originalSentence: 'I believe it is largely a positive development',
              band75Sentence: 'I contend that this transition constitutes a predominantly positive trajectory',
              improvementPrincipleVi: 'Dùng "contend/maintain" + danh từ trừu tượng thay cho "believe + development".',
            },
            {
              stt: 2,
              originalSentence: 'Admittedly, fast adoption of automated systems',
              band75Sentence: 'Admittedly, the rapid adoption of automated systems',
              improvementPrincipleVi: 'Kiểm tra mạo từ "the" trước cụm danh từ "the + adj + N + of..." và ưu tiên từ "rapid".',
            },
            {
              stt: 3,
              originalSentence: 'vulnerable employees earn less money, which widens the income gap',
              band75Sentence: 'vulnerable workers experience wage stagnation, thereby widening the income gap',
              improvementPrincipleVi: 'Thay "earn less money" bằng collocation kinh tế "experience wage stagnation".',
            },
            {
              stt: 4,
              originalSentence: 'so employees move into high-value cognitive roles',
              band75Sentence: 'enabling displaced employees to transition into high-value cognitive roles',
              improvementPrincipleVi: 'Chuyển mệnh đề kết quả "so + S + V" sang cụm phân từ "enabling/thereby allowing...".',
            },
            {
              stt: 5,
              originalSentence: 'I still contend that it represents a positive step forward',
              band75Sentence: 'I maintain that it represents a predominantly constructive trajectory',
              improvementPrincipleVi: 'Lược từ đệm thừa và chọn tính từ–danh từ học thuật nhất quán ở Kết bài.',
            },
            {
              stt: 6,
              originalSentence: 'A clear illustration is that hybrid software companies frequently achieve',
              band75Sentence: 'Illustrative of this is the success of hybrid software firms in achieving higher staff retention',
              improvementPrincipleVi: 'Vận dụng cấu trúc đảo ngữ nhẹ "Illustrative of this is..." để gây ấn tượng Band 8.0.',
            },
          ],
        },
        stage08Review: {
          completedAt: t(0.5),
          lastScorePercent: 94,
          passed90: true,
          attempts: 1,
        },
      },
      'topic-env-tax': (() => {
        const envFlashcards: Record<string, 'mastered'> = {};
        for (let i = 1; i <= 25; i++) {
          envFlashcards[`env-v${i}`] = 'mastered';
        }
        const env01 =
          'It is often argued that escalating fuel prices is the most effective remedy for environmental degradation. Although higher petrol costs discourage unnecessary private vehicle use, I disagree that this measure alone constitutes the optimal solution, as ecological threats demand a multifaceted strategy.';
        const env02 =
          'On the one hand, fuel surcharges act as an immediate financial deterrent that encourages drivers to curb carbon emissions. However, where viable public transit is absent, suburban workers still rely on personal cars for daily commuting. As a result, steep fuel taxes disproportionately burden low-income households without eliminating urban air pollution. For instance, factory employees outside metro networks must absorb rising petrol expenses every month.';
        const env03 =
          'On the other hand, lasting environmental recovery requires a multifaceted strategy targeting the root causes of ecological degradation. Instead of taxing motorists alone, governments should invest in reliable bus networks while providing subsidies to incentivize green innovation across power and manufacturing sectors. When clean alternatives become affordable, societies can transition away from fossil fuel dependency smoothly. For example, Nordic nations reduced transport emissions rapidly by pairing metro expansion with electric vehicle incentives.';
        const env04 =
          'In conclusion, while raising fuel taxes helps moderate discretionary driving, it cannot serve as a single policy measure; combining public transit upgrades with renewable energy investment offers far stronger long-term protection.';
        const env05 = `${env01}\n\n${env02}\n\n${env03}\n\n${env04}`;
        const env06 =
          'Whether public funds should prioritize mass transit systems over constructing additional roads remains a central urban planning debate. I strongly agree that governments ought to invest heavily in public transportation rather than expanding highway networks.\n\n' +
          'Admittedly, building wider roads may ease bottlenecks in sparsely populated regions in the short term. However, new highway capacity consistently induces additional private vehicle use, which eventually recreates severe congestion and elevates urban air pollution levels. Moreover, sprawling road construction consumes valuable green land and increases long-term maintenance expenses for municipalities. For instance, several car-centric metropolitan areas saw traffic delays return within five years of opening new ring roads.\n\n' +
          'Conversely, funding viable public transit delivers sustainable mobility and environmental dividends. Modern metro lines and electric bus corridors move thousands of commuters per hour while consuming far less energy per passenger than individual automobiles. When reliable schedules and affordable fares make transit convenient, citizens willingly switch from private cars, thereby curbing carbon emissions and lowering household commuting costs. A clear illustration is Tokyo, where dense rail networks enable millions of residents to commute efficiently with minimal traffic gridlock.\n\n' +
          'In conclusion, expanding road networks merely postpones congestion, whereas sustained investment in public transportation provides an equitable, low-emission foundation for growing cities.';

        const makeEnvEval = (
          stageId: WritingStageId,
          text: string,
          scores: { tr: number; cc: number; lr: number; gra: number; overallBand: number },
          summaryVi: string,
          hoursAgo: number
        ): StageEvaluation => ({
          stageId,
          submittedAt: t(hoursAgo),
          learnerText: text,
          wordCount: text.split(/\s+/).filter(Boolean).length,
          scores,
          passed: true,
          peelLogicScore: {
            pointClear: true,
            abcChainScore: stageId === '06' ? 9 : 8,
            exampleRelevant: true,
            linkStrong: true,
            logicCommentVi: 'Lập luận chặt chẽ theo chuỗi A → B → C, phản biện rõ từ khóa tuyệt đối "the best way".',
          },
          summaryVi,
          criteriaFeedback: {
            trVi: 'Giải quyết trọn vẹn yêu cầu đề bài Agree/Disagree với lập trường nhất quán.',
            ccVi: 'Liên kết mượt mà giữa các câu và đoạn văn nhờ cấu trúc tương phản rõ nét.',
            lrVi: 'Dùng tự nhiên các collocations chủ đề môi trường: viable public transit, disproportionately burden, multifaceted strategy.',
            graVi: 'Câu phức kiểm soát tốt, đa dạng mệnh đề điều kiện và phân từ.',
          },
          errors: [
            {
              errorGroup: 'LR',
              wrongQuote: 'must absorb rising petrol expenses every month',
              explanationVi: 'Có thể nâng cấp thành "face a regressive fiscal burden" ở mức Band 8.0+.',
              correctedBand75: 'are forced to absorb an escalating cost-of-living burden each month',
              improvementPrincipleVi: 'Dùng danh từ học thuật chính xác hơn cho ngữ cảnh kinh tế hộ gia đình.',
            },
          ],
          modelUpgradeEn: text,
        });

        const e1 = makeEnvEval('01', env01, { tr: 6.5, cc: 7.0, lr: 7.0, gra: 6.5, overallBand: 7.0 }, 'Mở bài phản biện trực diện cụm "the best way" và mở ra hướng chiến lược đa chiều.', 16);
        const e2 = makeEnvEval('02', env02, { tr: 7.0, cc: 7.0, lr: 7.0, gra: 7.0, overallBand: 7.0 }, 'Thân bài 1 chỉ rõ giới hạn công bằng xã hội khi thiếu giao thông công cộng.', 13);
        const e3 = makeEnvEval('03', env03, { tr: 7.0, cc: 7.0, lr: 7.5, gra: 7.0, overallBand: 7.0 }, 'Thân bài 2 phát triển giải pháp đa chiều với ví dụ Bắc Âu thuyết phục.', 9);
        const e4 = makeEnvEval('04', env04, { tr: 7.0, cc: 7.0, lr: 7.5, gra: 7.0, overallBand: 7.0 }, 'Kết luận súc tích, khẳng định lại lập trường Partly Disagree.', 6);
        const e5 = makeEnvEval('05', env05, { tr: 7.5, cc: 7.5, lr: 7.5, gra: 7.0, overallBand: 7.5 }, 'Bài ghép 4 đoạn hoàn chỉnh, mạch lập luận PEEL xuyên suốt.', 3.5);
        const e6 = makeEnvEval('06', env06, { tr: 7.5, cc: 7.5, lr: 7.5, gra: 7.5, overallBand: 7.5 }, 'Bài tự viết độc lập về đầu tư giao thông công cộng đạt chuẩn Band 7.5 trên cả 4 tiêu chí.', 1.5);

        return {
          topicId: 'topic-env-tax',
          selectedApproachId: 'env-partly-disagree',
          stage00ACompleted: true,
          stage00B: {
            copiedToNotebook: true,
            flashcardStatus: envFlashcards,
            flashcardsCompleted: true,
            quizPassed100: true,
            unmasteredIds: [],
            quizAttempts: 1,
          },
          unlockedStage: '08',
          drafts: { '01': env01, '02': env02, '03': env03, '04': env04, '05': env05, '06': env06 },
          stage06Brainstorm: {
            intro: 'Bối cảnh: Tranh luận ưu tiên ngân sách cho giao thông công cộng hay đường bộ mới. Lập trường: Ủng hộ mạnh mẽ đầu tư giao thông công cộng.',
            body1: '(P) Mở rộng đường không giải quyết tận gốc tắc đường. (A) Xây thêm làn đường → (B) Kích thích nhu cầu mua thêm xe cá nhân (induced demand) → (C) Tắc đường tái diễn & tăng khí thải. Ví dụ: Các đô thị xây đường vành đai vẫn kẹt xe sau 5 năm.',
            body2: '(P) Giao thông công cộng tối ưu năng lực chở khách & giảm phát thải. (A) Tàu điện & xe buýt đúng giờ, giá hợp lý → (B) Người dân chuyển từ xe cá nhân sang tàu → (C) Giảm ùn tắc & chi phí đi lại. Ví dụ: Mạng lưới đường sắt Tokyo.',
            conclusion: 'Tóm lại: Mở đường mới chỉ trì hoãn ùn tắc; đầu tư giao thông công cộng mới tạo nền tảng đô thị bền vững.',
          },
          evaluations: { '01': e1, '02': e2, '03': e3, '04': e4, '05': e5, '06': e6 },
          evaluationHistory: [e1, e2, e3, e4, e5, e6],
          stage07Report: {
            generatedAt: t(1),
            overallSummaryVi: 'Hoàn thành xuất sắc dạng bài Agree / Disagree đạt mục tiêu Band 7.5.',
            strengthsVi: [
              'Phản biện chính xác từ khóa "the best way" ngay từ Mở bài.',
              'Vận dụng tốt các cụm học thuật chủ đề môi trường và giao thông đô thị.',
            ],
            nextPrioritiesVi: [
              'Tăng cường cấu trúc danh hóa (nominalization) và câu điều kiện đảo ngữ cho mục tiêu Band 8.0+.',
            ],
            table1Errors: [
              {
                stt: 1,
                stageLabel: 'Giai đoạn 02',
                errorCategory: 'LR',
                studentQuote: 'must absorb rising petrol expenses every month',
                rootCauseVi: 'Diễn đạt rõ nghĩa nhưng có thể cô đọng hơn theo văn phong kinh tế học thuật.',
              },
            ],
            table2Upgrades: [
              {
                stt: 1,
                originalSentence: 'must absorb rising petrol expenses every month',
                band75Sentence: 'face a regressive cost-of-living burden every month',
                improvementPrincipleVi: 'Dùng thuật ngữ tài chính chính xác để tăng điểm Lexical Resource.',
              },
            ],
          },
          stage08Review: {
            completedAt: t(0.4),
            lastScorePercent: 95,
            passed90: true,
            attempts: 1,
          },
        };
      })(),
      'topic-edu-practical': (() => {
        const eduFlashcards: Record<string, 'mastered'> = {};
        for (let i = 1; i <= 25; i++) {
          eduFlashcards[`edu-v${i}`] = 'mastered';
        }
        const edu01 =
          'The primary mission of tertiary education remains a subject of debate, with some prioritizing theoretical knowledge and others advocating career-specific training. This essay examines both perspectives before arguing that universities should strike a delicate balance between the two missions.';
        const edu02 =
          'Advocates of pure academic rigor rightly emphasize the enduring value of foundational inquiry. Through theoretical study and independent research, undergraduates cultivate critical thinking faculties rather than relying on rote memorization. Because rapid technological change can render narrow technical skills obsolete within years, strong conceptual grounding fosters long-term intellectual adaptability. For example, computer science students who master core mathematics can easily learn emerging programming frameworks throughout their careers.';
        const edu03 =
          'Nevertheless, preparing students for concrete professions is equally indispensable in modern economies. Employers expect vocational readiness alongside academic degrees when hiring recent graduates. By integrating work-integrated learning and structured internships to bridge the gap between lecture halls and workplaces, universities equip graduates with transferable soft skills and enable a smooth transition into competitive job markets. For instance, engineering faculties that partner with technology firms achieve consistently higher graduate employment rates.';
        const edu04 =
          'In conclusion, while foundational scholarship builds lifelong intellectual resilience, embedding practical career preparation remains essential for graduate employability and societal progress.';
        const edu05 = `${edu01}\n\n${edu02}\n\n${edu03}\n\n${edu04}`;
        const edu06 =
          'An increasing number of secondary school leavers take a gap year to gain work experience or travel prior to entering university. While delaying formal study carries minor financial and academic risks, I believe the maturity and clarity gained far outweigh these disadvantages.\n\n' +
          'On the one hand, pausing education for twelve months can disrupt study momentum for some students. After earning regular wages or enjoying unstructured travel, young adults may find it difficult to readjust to strict reading schedules and examination pressures. Additionally, without careful budgeting, overseas travel can strain family finances or postpone entry into graduate professions by a year. For example, students who work solely in casual retail roles without saving often return to campus feeling fatigued rather than focused.\n\n' +
          'On the other hand, purposeful gap-year experiences foster independence and sharper career direction. Managing living expenses or working alongside older colleagues builds self-reliance and practical communication skills that classrooms rarely replicate. Consequently, students enter degree programs with clearer academic motivation, reducing costly major changes and dropout rates. A clear illustration is that university admissions surveys frequently report stronger classroom engagement among entrants who completed structured volunteering or internships before matriculation.\n\n' +
          'In conclusion, although a poorly planned break risks temporary study inertia, a structured gap year equips young people with resilience and clearer purpose that yield lasting academic benefits.';

        const makeEduEval = (
          stageId: WritingStageId,
          text: string,
          scores: { tr: number; cc: number; lr: number; gra: number; overallBand: number },
          summaryVi: string,
          hoursAgo: number
        ): StageEvaluation => ({
          stageId,
          submittedAt: t(hoursAgo),
          learnerText: text,
          wordCount: text.split(/\s+/).filter(Boolean).length,
          scores,
          passed: true,
          peelLogicScore: {
            pointClear: true,
            abcChainScore: 9,
            exampleRelevant: true,
            linkStrong: true,
            logicCommentVi: 'Phân tích cân xứng cả 2 vế và đưa quan điểm tích hợp hài hòa theo đúng khung PEEL + A → B → C.',
          },
          summaryVi,
          criteriaFeedback: {
            trVi: 'Thảo luận sâu cả 2 quan điểm và thể hiện lập trường cân bằng xuyên suốt.',
            ccVi: 'Phân đoạn rõ ràng, chuyển ý mượt giữa học thuật và thực tiễn.',
            lrVi: 'Sử dụng nhuần nhuyễn các collocation C1: academic rigor, render narrow technical skills obsolete, work-integrated learning.',
            graVi: 'Đa dạng cấu trúc câu phức và cụm phân từ chính xác.',
          },
          errors: [
            {
              errorGroup: 'GRA',
              wrongQuote: 'students who work solely in casual retail roles without saving often return to campus feeling fatigued',
              explanationVi: 'Câu đúng ngữ pháp và tự nhiên; có thể tinh gọn thêm bằng cụm phân từ hoặc đảo ngữ nhẹ để chạm Band 8.0.',
              correctedBand75: 'those engaged solely in casual retail roles without clear savings goals frequently return to campus mentally fatigued',
              improvementPrincipleVi: 'Dùng đại từ thay thế học thuật ("those + past participle") để tăng độ súc tích ở Band 8.0.',
            },
          ],
          modelUpgradeEn: text,
        });

        const d1 = makeEduEval('01', edu01, { tr: 7.0, cc: 7.0, lr: 7.0, gra: 7.0, overallBand: 7.0 }, 'Mở bài Discuss Both Views giới thiệu tự nhiên hai luồng ý kiến và thesis cân bằng.', 15);
        const d2 = makeEduEval('02', edu02, { tr: 7.0, cc: 7.0, lr: 7.5, gra: 7.0, overallBand: 7.0 }, 'Thân bài 1 lập luận sâu giá trị tư duy phản biện và khả năng thích ứng dài hạn.', 12);
        const d3 = makeEduEval('03', edu03, { tr: 7.0, cc: 7.5, lr: 7.5, gra: 7.0, overallBand: 7.0 }, 'Thân bài 2 kết nối nhu cầu nhà tuyển dụng với mô hình thực tập doanh nghiệp.', 8);
        const d4 = makeEduEval('04', edu04, { tr: 7.5, cc: 7.5, lr: 7.5, gra: 7.0, overallBand: 7.5 }, 'Kết luận cô đọng và nhất quán hoàn toàn với Mở bài.', 5);
        const d5 = makeEduEval('05', edu05, { tr: 7.5, cc: 7.5, lr: 7.5, gra: 7.5, overallBand: 7.5 }, 'Bài ghép 4 đoạn đạt chuẩn Band 7.5 cân đối giữa hai quan điểm.', 3);
        const d6 = makeEduEval('06', edu06, { tr: 7.5, cc: 7.5, lr: 7.5, gra: 7.5, overallBand: 7.5 }, 'Bài tự viết độc lập về Gap Year đạt trọn vẹn Band 7.5 trên cả 4 tiêu chí.', 1);

        return {
          topicId: 'topic-edu-practical',
          selectedApproachId: 'edu-synthesis',
          stage00ACompleted: true,
          stage00B: {
            copiedToNotebook: true,
            flashcardStatus: eduFlashcards,
            flashcardsCompleted: true,
            quizPassed100: true,
            unmasteredIds: [],
            quizAttempts: 1,
          },
          unlockedStage: '08',
          drafts: { '01': edu01, '02': edu02, '03': edu03, '04': edu04, '05': edu05, '06': edu06 },
          stage06Brainstorm: {
            intro: 'Bối cảnh: Học sinh nghỉ một năm (gap year) đi làm hoặc du lịch trước đại học. Lập trường: Lợi ích vượt trội nếu có kế hoạch rõ ràng.',
            body1: '(P) Bất lợi về nhịp học & tài chính. (A) Tạm dừng học 12 tháng → (B) Khó bắt nhịp lại áp lực thi cử & tốn chi phí nếu không tiết kiệm → (C) Chậm tiến độ tốt nghiệp. Ví dụ: Làm việc thời vụ không định hướng dễ mệt mỏi.',
            body2: '(P) Lợi ích về trưởng thành & định hướng ngành học. (A) Tự quản lý tài chính và giao tiếp môi trường thực tế → (B) Rèn tính tự lập & hiểu rõ đam mê → (C) Giảm tỷ lệ đổi ngành và bỏ học. Ví dụ: Khảo sát tuyển sinh đại học cho thấy nhóm từng tình nguyện học tập chủ động hơn.',
            conclusion: 'Tóm lại: Dù có rủi ro chững nhịp ngắn hạn, một năm gap year có định hướng giúp sinh viên chín chắn và học đại học hiệu quả hơn.',
          },
          evaluations: { '01': d1, '02': d2, '03': d3, '04': d4, '05': d5, '06': d6 },
          evaluationHistory: [d1, d2, d3, d4, d5, d6],
          stage07Report: {
            generatedAt: t(0.8),
            overallSummaryVi: 'Hoàn thành xuất sắc dạng bài Discuss Both Views & Give Your Opinion đạt Band 7.5.',
            strengthsVi: [
              'Phân tích cân xứng cả 2 quan điểm và giữ vững lập trường tổng hợp.',
              'Vận dụng chuẩn xác chuỗi nhân–quả A → B → C ở bài tự viết độc lập.',
            ],
            nextPrioritiesVi: [
              'Bổ sung cấu trúc đại từ phân từ và liên kết liên ngành để hướng tới Band 8.0.',
            ],
            table1Errors: [
              {
                stt: 1,
                stageLabel: 'Giai đoạn 06',
                errorCategory: 'GRA',
                studentQuote: 'students who work solely in casual retail roles without saving',
                rootCauseVi: 'Cấu trúc đúng nhưng có thể tinh gọn thành cụm rút gọn học thuật.',
              },
            ],
            table2Upgrades: [
              {
                stt: 1,
                originalSentence: 'students who work solely in casual retail roles without saving',
                band75Sentence: 'those engaged solely in casual retail roles without clear savings goals',
                improvementPrincipleVi: 'Dùng "those + V-ed/V-ing" để tránh lặp danh từ và nâng điểm GRA.',
              },
            ],
          },
        stage08Review: {
          completedAt: t(0.3),
          lastScorePercent: 92,
          passed90: true,
          attempts: 1,
        },
      };
    })(),
    ...(() => {
      const makeCompleteProgress = (cfg: {
        topicId: string;
        approachId: string;
        vocabPrefix: string;
        vocabCount: number;
        band: number;
        stage08Score: number;
        promotedToBand?: number;
        drafts: Record<'01' | '02' | '03' | '04' | '06', string>;
        brainstorm: { intro: string; body1: string; body2: string; conclusion: string };
        summaryNote: string;
        hoursOffset: number;
      }): TopicProgress => {
        const fc: Record<string, 'mastered'> = {};
        for (let i = 1; i <= cfg.vocabCount; i++) {
          fc[`${cfg.vocabPrefix}-${i}`] = 'mastered';
        }
        const d05 = `${cfg.drafts['01']}\n\n${cfg.drafts['02']}\n\n${cfg.drafts['03']}\n\n${cfg.drafts['04']}`;
        const mkEval = (st: WritingStageId, txt: string, b: number, h: number): StageEvaluation => ({
          stageId: st,
          submittedAt: t(h),
          learnerText: txt,
          wordCount: txt.split(/\s+/).filter(Boolean).length,
          scores: { tr: b, cc: b, lr: b, gra: b, overallBand: b },
          passed: true,
          peelLogicScore: {
            pointClear: true,
            abcChainScore: b >= 7.5 ? 9 : 8,
            exampleRelevant: true,
            linkStrong: true,
            logicCommentVi: `${cfg.summaryNote} — Chuỗi PEEL + A → B → C rõ ràng, bám sát yêu cầu đề.`,
          },
          summaryVi: `${cfg.summaryNote} (Giai đoạn ${st} đạt Band ${b.toFixed(1)}).`,
          criteriaFeedback: {
            trVi: 'Giải quyết trọn vẹn yêu cầu đề bài, giữ lập trường nhất quán.',
            ccVi: 'Liên kết câu và phân đoạn mạch lạc theo logic nguyên nhân – hệ quả.',
            lrVi: 'Vận dụng tự nhiên các collocation mục tiêu đúng bậc Band.',
            graVi: 'Kiểm soát tốt ngữ pháp và đa dạng cấu trúc câu phù hợp Band mục tiêu.',
          },
          errors: [],
          modelUpgradeEn: txt,
        });
        const earlyBand = Math.max(5.5, normalizeIeltsBand(cfg.band - 0.5));
        const e1 = mkEval('01', cfg.drafts['01'], earlyBand, cfg.hoursOffset + 6);
        const e2 = mkEval('02', cfg.drafts['02'], earlyBand, cfg.hoursOffset + 5);
        const e3 = mkEval('03', cfg.drafts['03'], cfg.band, cfg.hoursOffset + 4);
        const e4 = mkEval('04', cfg.drafts['04'], cfg.band, cfg.hoursOffset + 3);
        const e5 = mkEval('05', d05, cfg.band, cfg.hoursOffset + 2);
        const e6 = mkEval('06', cfg.drafts['06'], cfg.band, cfg.hoursOffset + 1);

        return {
          topicId: cfg.topicId,
          selectedApproachId: cfg.approachId,
          stage00ACompleted: true,
          stage00B: {
            copiedToNotebook: true,
            flashcardStatus: fc,
            flashcardsCompleted: true,
            quizPassed100: true,
            unmasteredIds: [],
            quizAttempts: 1,
          },
          unlockedStage: '08',
          drafts: {
            '01': cfg.drafts['01'],
            '02': cfg.drafts['02'],
            '03': cfg.drafts['03'],
            '04': cfg.drafts['04'],
            '05': d05,
            '06': cfg.drafts['06'],
          },
          stage06Brainstorm: cfg.brainstorm,
          evaluations: { '01': e1, '02': e2, '03': e3, '04': e4, '05': e5, '06': e6 },
          evaluationHistory: [e1, e2, e3, e4, e5, e6],
          stage07Report: {
            generatedAt: t(cfg.hoursOffset + 0.5),
            overallSummaryVi: `${cfg.summaryNote} — Đã hoàn thành toàn bộ lộ trình 01 → 06 đạt Band ${cfg.band.toFixed(1)}.`,
            strengthsVi: [
              `Vận dụng tốt ${cfg.vocabCount} từ vựng & collocations trọng tâm theo Band ${cfg.band.toFixed(1)}.`,
              'Giữ chắc khung PEEL và chuỗi nhân–quả A → B → C khi chuyển sang bài tự viết độc lập Giai đoạn 06.',
            ],
            nextPrioritiesVi: [
              'Tiếp tục đa dạng hóa cấu trúc câu phức và collocation đặc thù ở bậc Band tiếp theo.',
            ],
            table1Errors: [],
            table2Upgrades: [],
          },
          stage08Review: {
            completedAt: t(cfg.hoursOffset),
            lastScorePercent: cfg.stage08Score,
            passed90: true,
            attempts: 1,
            decision: cfg.promotedToBand ? 'level_up' : undefined,
            promotedToBand: cfg.promotedToBand,
          },
        };
      };

      const lvl2Hours = 48;
      const lvl3ExtraHours = 4;

      return {
        // 5 Dạng Đề Đã Hoàn Thành Ở Level Trước (Band 5.0 → 6.5)
        't2-pos-neg': makeCompleteProgress({
          topicId: 't2-pos-neg',
          approachId: 't2pn-negative',
          vocabPrefix: 't2pn',
          vocabCount: 20,
          band: 6.5,
          stage08Score: 93,
          promotedToBand: 7.5,
          hoursOffset: lvl2Hours + 10,
          summaryNote: 'Hoàn thành dạng Positive/Negative (Level 5.0 → 6.5)',
          drafts: {
            '01': 'Modern labor-saving devices and processed foods have made daily tasks far more convenient than before. Although these tools free up personal time, I believe this shift is largely negative because it promotes physical inactivity and weakens culinary habits.',
            '02': 'First, heavy reliance on automated appliances dramatically reduces everyday physical movement. When washing machines and food delivery replace manual chores, people burn fewer calories and sit for longer periods, increasing obesity and heart disease risks. For example, office employees who commute by car and order dinner online rarely reach daily activity goals.',
            '03': 'Second, ready-made convenience foods erode traditional family cooking and balanced nutrition. Processed meals typically contain excessive sodium and sugar while containing few fresh vegetables, which harms long-term metabolic health and weakens family bonds around shared cooking. For instance, many urban households now heat packaged dinners separately instead of cooking together.',
            '04': 'In conclusion, despite saving valuable time, overdependence on convenient devices and prepared foods brings negative health and social consequences overall.',
            '06': 'Many shoppers today purchase new electronic devices as soon as minor upgrades appear rather than repairing older models. I believe this habit is predominantly negative because it accelerates electronic waste and places needless financial strain on households.\n\nFirst, frequent replacement creates mounting toxic waste that harms the environment. When functioning phones are discarded prematurely, landfills fill with heavy metals and plastics that leak into soil and groundwater. For instance, millions of smartphones are thrown away yearly simply because battery life declines slightly.\n\nSecond, chasing every new release encourages wasteful spending and weakens saving habits. Aggressive advertising persuades consumers to take installment loans for features they rarely use, leaving families with less money for education or emergencies. A common example is young workers upgrading laptops annually despite only using basic office software.\n\nIn conclusion, replacing functional electronics frequently is a harmful consumer trend that damages ecosystems and personal finances alike.',
          },
          brainstorm: {
            intro: 'Bối cảnh: Người tiêu dùng thay thiết bị điện tử mới liên tục thay vì sửa chữa. Lập trường: Xu hướng tiêu cực vì tăng rác thải điện tử và áp lực tài chính.',
            body1: '(P) Tăng rác thải độc hại. (A) Vứt thiết bị còn dùng được → (B) Kim loại nặng rò rỉ đất & nước → (C) Ô nhiễm môi trường lâu dài.',
            body2: '(P) Lãng phí tài chính cá nhân. (A) Chạy theo quảng cáo nâng cấp nhỏ → (B) Mua trả góp không cần thiết → (C) Giảm tích lũy cho giáo dục & dự phòng.',
            conclusion: 'Tóm lại: Thay mới quá nhanh gây hại cả môi trường lẫn ngân sách gia đình.',
          },
        }),
        't2-agree-disagree': makeCompleteProgress({
          topicId: 't2-agree-disagree',
          approachId: 't2ad-partly',
          vocabPrefix: 't2ad',
          vocabCount: 20,
          band: 6.5,
          stage08Score: 93,
          promotedToBand: 7.5,
          hoursOffset: lvl2Hours + 8,
          summaryNote: 'Hoàn thành dạng Agree/Disagree (Level 5.0 → 6.5)',
          drafts: {
            '01': 'Rapid technological progress has transformed modern workplaces and shortened standard working hours in many industries. While I agree that longer weekends can reduce stress and stimulate leisure spending, I believe a rigid two-day weekend may not suit every sector.',
            '02': 'On the one hand, an extra day of rest clearly improves mental wellbeing and local economies. Employees who enjoy three days off recover from weekly exhaustion more effectively, return to work with sharper focus, and spend more time visiting restaurants or domestic attractions. For example, several trial programs in European offices reported lower burnout alongside steady output.',
            '03': 'On the other hand, compressing full workloads into four days can raise pressure in essential services. Hospitals, logistics networks, and customer support teams operate continuously, so cutting individual shifts without hiring extra staff creates understaffing or heavier daily fatigue. For instance, retail stores often need weekend shifts to serve busy working families.',
            '04': 'In conclusion, although a longer weekend boosts recovery and leisure industries, flexible scheduling works far better than applying one strict rule across all jobs.',
            '06': 'Some employers argue that working from home should become a permanent option for all office staff. While remote arrangements improve personal flexibility, I partly disagree that every office role can stay completely remote without hurting collaboration.\n\nOn the one hand, permanent home-based work lowers commuting stress and saves operational costs. Eliminating daily travel gives staff extra hours for family life and focused work while companies spend less on large office buildings. For example, many software teams maintain strong coding speed while working remotely.\n\nOn the other hand, full-time remote schedules can weaken teamwork and slow training for new employees. Without face-to-face discussions, junior workers find it harder to ask quick questions and build trust with mentors, which can delay career growth. For instance, recent graduates often feel isolated during purely online onboarding.\n\nIn conclusion, although remote work offers clear lifestyle and cost gains, hybrid attendance remains more balanced than making every job fully remote.',
          },
          brainstorm: {
            intro: 'Bối cảnh: Có ý kiến nên cho nhân viên văn phòng làm việc tại nhà vĩnh viễn. Lập trường: Đồng ý một phần — linh hoạt tốt nhưng không nên 100% ở nhà.',
            body1: '(P) Giảm căng thẳng đi lại & chi phí. (A) Bỏ giờ kẹt xe → (B) Tập trung công việc sâu & tiết kiệm mặt bằng → (C) Nâng chất lượng sống.',
            body2: '(P) Hạn chế đào tạo & gắn kết. (A) Thiếu tương tác trực tiếp → (B) Nhân sự mới khó hỏi nhanh cố vấn → (C) Chậm phát triển kỹ năng.',
            conclusion: 'Tóm lại: Mô hình kết hợp (hybrid) cân bằng tốt hơn làm việc từ xa hoàn toàn.',
          },
        }),
        't2-discuss-both': makeCompleteProgress({
          topicId: 't2-discuss-both',
          approachId: 't2db-mixed',
          vocabPrefix: 't2db',
          vocabCount: 20,
          band: 6.5,
          stage08Score: 93,
          promotedToBand: 7.5,
          hoursOffset: lvl2Hours + 6,
          summaryNote: 'Hoàn thành dạng Discuss Both Views (Level 5.0 → 6.5)',
          drafts: {
            '01': 'Educators debate whether students should be grouped by academic ability or taught in mixed-ability classrooms. This essay discusses both viewpoints and argues that mixed classrooms paired with targeted extra support offer the fairest approach.',
            '02': 'Supporters of ability streaming emphasize tailored teaching efficiency. When students with comparable learning speeds study together, teachers can adjust lesson pace appropriately so high achievers explore advanced tasks while struggling learners receive patient explanation without feeling rushed. For example, streamed mathematics classes often help top students prepare smoothly for competitions.',
            '03': 'However, separating children by ability carries serious social and motivational drawbacks. Placing students in lower groups can damage self-confidence and lower expectations, whereas mixed classrooms allow peers to exchange ideas and develop empathy across diverse backgrounds. For instance, collaborative science projects often inspire quieter students when they work beside confident classmates.',
            '04': 'In conclusion, while grouping by ability simplifies lesson pacing, keeping mixed-ability classes with flexible small-group tutoring supports both academic growth and social fairness.',
            '06': 'Some people believe schools should teach practical life skills such as cooking and budgeting, while others contend class time belongs strictly to traditional academic subjects. Both approaches offer clear benefits, yet I believe schools should integrate core life skills alongside academic study.\n\nOn the one hand, prioritizing academic subjects builds analytical foundations required for higher education. Mastering mathematics, science, and literacy trains logical reasoning and opens pathways to university degrees and specialized careers. For example, strong reading comprehension helps students understand complex manuals and legal contracts later in life.\n\nOn the other hand, practical subjects equip teenagers for independent adulthood. Learning how to prepare nutritious meals and manage monthly budgets prevents avoidable debt and unhealthy eating habits after graduation. A clear example is high schools offering basic personal finance workshops that teach students how to avoid high-interest credit debt.\n\nIn conclusion, although academic study remains essential for intellectual growth, dedicating modest time to life skills prepares young people far better for real life.',
          },
          brainstorm: {
            intro: 'Bối cảnh: Tranh luận trường học nên dạy kỹ năng sống hay chỉ dạy môn học thuật. Lập trường: Kết hợp cả hai hài hòa.',
            body1: '(P) Môn học thuật tạo nền tảng đại học & tư duy logic. Ví dụ: Đọc hiểu tốt giúp xử lý tài liệu chuyên môn sau này.',
            body2: '(P) Kỹ năng sống giúp tự lập sớm. (A) Biết nấu ăn & lập ngân sách → (B) Tránh nợ xấu & ăn uống thiếu lành mạnh → (C) Trưởng thành vững vàng.',
            conclusion: 'Tóm lại: Học thuật là trụ cột nhưng cần lồng ghép kỹ năng sống thiết yếu.',
          },
        }),
        't2-adv-disadv': makeCompleteProgress({
          topicId: 't2-adv-disadv',
          approachId: 't2av-benefits',
          vocabPrefix: 't2av',
          vocabCount: 20,
          band: 6.5,
          stage08Score: 93,
          promotedToBand: 7.5,
          hoursOffset: lvl2Hours + 4,
          summaryNote: 'Hoàn thành dạng Advantages/Disadvantages (Level 5.0 → 6.5)',
          drafts: {
            '01': 'An increasing number of students choose to pursue university degrees abroad rather than studying at home. Although overseas study involves substantial tuition expenses and homesickness, I believe the long-term career and personal advantages clearly outweigh these drawbacks.',
            '02': 'Admittedly, relocating to a foreign campus brings financial and emotional challenges. High living costs and international tuition fees can strain family savings, while language barriers may leave first-year students feeling isolated from familiar support networks. For instance, many newcomers initially hesitate to participate in class discussions until their academic English improves.',
            '03': 'Nevertheless, studying overseas fosters independence and boosts global career prospects. Managing rent, part-time jobs, and multicultural teamwork teaches adaptability, while internationally recognized degrees attract competitive employers back home or abroad. For example, graduates fluent in a second language frequently secure faster promotions in multinational companies.',
            '04': 'In conclusion, even though international education demands careful financial planning and emotional resilience, its lifelong personal and professional rewards are far greater.',
            '06': 'Many young adults today move from rural hometowns to major cities in search of university places and employment. Although urban relocation increases living expenses and reduces family closeness, I think the economic and educational advantages outweigh these disadvantages.\n\nOn the one hand, living in big cities brings high rent and social pressure. Young workers often spend a large share of their salary on small apartments and long commutes while missing daily support from relatives during difficult periods.\n\nOn the other hand, metropolitan centers offer wider career networks and specialized training. Concentration of corporations, hospitals, and universities lets ambitious individuals gain faster work experience and higher salaries that help them support family members financially. For example, young engineers in major hubs gain hands-on exposure to modern projects within months of graduating.\n\nIn conclusion, despite higher living costs, moving to large cities provides superior career growth that outweighs temporary personal sacrifices.',
          },
          brainstorm: {
            intro: 'Bối cảnh: Người trẻ rời quê lên thành phố lớn học và làm việc. Lập trường: Lợi ích nghề nghiệp vượt trội bất lợi chi phí.',
            body1: '(P) Áp lực chi phí & xa gia đình. (A) Giá thuê nhà cao & kẹt xe → (B) Tiêu tốn thu nhập & thiếu chỗ dựa tinh thần hằng ngày.',
            body2: '(P) Cơ hội thăng tiến & đào tạo. (A) Tập trung doanh nghiệp & đại học → (B) Học hỏi dự án lớn & thu nhập cao → (C) Tự chủ & phụ giúp gia đình.',
            conclusion: 'Tóm lại: Cơ hội phát triển sự nghiệp ở đô thị lớn hơn rào cản ngắn hạn.',
          },
        }),
        't2-cause-sol': makeCompleteProgress({
          topicId: 't2-cause-sol',
          approachId: 't2cs-dual',
          vocabPrefix: 't2cs',
          vocabCount: 20,
          band: 6.5,
          stage08Score: 93,
          promotedToBand: 7.5,
          hoursOffset: lvl2Hours + 2,
          summaryNote: 'Hoàn thành dạng Causes & Solutions (Level 5.0 → 6.5)',
          drafts: {
            '01': 'Despite growing awareness of waste pollution, household recycling rates remain disappointingly low in many nations. This issue stems mainly from inconvenient collection facilities and weak public incentives, yet both barriers can be solved through better infrastructure and financial rewards.',
            '02': 'Two key factors explain why few citizens recycle consistently. First, insufficient color-coded bins make waste sorting inconvenient in dense apartment blocks. In addition, without clear labeling or financial incentives, households toss recyclables into general trash, contaminating entire loads. For example, residents in buildings with only one shared chute rarely separate glass bottles from food waste.',
            '03': 'To resolve this problem, municipal authorities should combine convenient collection with deposit-refund schemes. Providing color-coded bins with weekly curbside pickup simplifies sorting, while refunding small deposits when shoppers return clean bottles motivates consistent participation. For instance, reverse vending machines in European supermarkets significantly boosted plastic bottle recovery.',
            '04': 'In conclusion, expanding neighborhood sorting bins alongside bottle-deposit rewards provides the clearest path toward higher household recycling rates.',
            '06': 'Supermarkets rely heavily on plastic packaging for most everyday products, generating severe waste. This overuse occurs due to low packaging costs and consumer demand for convenience, and it can be addressed through material taxes and refill stations.\n\nPlastic dominates retail shelves mainly because it is cheap and extends shelf life. Manufacturers wrap single fruits and snacks in thin plastic to lower transport spoilage and attract busy shoppers seeking quick grab-and-go items.\n\nTo curb this trend, governments should tax single-use wrapping and require supermarkets to offer refill aisles. Raising fees on virgin plastic pushes brands toward biodegradable paper, while discounted refill containers encourage shoppers to reuse sturdy jars. For example, several grocery chains saw plastic bag use plunge after charging a small checkout fee.\n\nIn conclusion, plastic overuse stems from low costs and convenience, so taxing disposable films and promoting reusable containers offers practical relief.',
          },
          brainstorm: {
            intro: 'Bối cảnh: Siêu thị dùng quá nhiều bao bì nhựa gây rác thải. Nguyên nhân: Rẻ & tiện lợi. Giải pháp: Đánh thuế bao bì & trạm chiết rót lại.',
            body1: '(P) Chi phí thấp & tâm lý mua nhanh. (A) Nhựa nhẹ giúp giảm hư hỏng khi vận chuyển → (B) Doanh nghiệp đóng gói cả rau quả lẻ → (C) Rác thải tăng vọt.',
            body2: '(P) Đánh thuế & khuyến khích dùng lại. (A) Thu phí nhựa dùng một lần + quầy refill giảm giá → (B) Người mua mang hộp tái sử dụng → (C) Giảm rác bao bì.',
            conclusion: 'Tóm lại: Kết hợp chế tài thuế và thói quen mang hộp đựng sẽ giảm mạnh rác nhựa.',
          },
        }),

        // 2 Dạng Bổ Sung Để Đủ 5/5 Dạng Ở Level Hiện Tại (Band 6.5 → 7.5)
        't3-adv-disadv': makeCompleteProgress({
          topicId: 't3-adv-disadv',
          approachId: 't3av-disadvantages',
          vocabPrefix: 't3av',
          vocabCount: 25,
          band: 7.5,
          stage08Score: 94,
          hoursOffset: lvl3ExtraHours + 2,
          summaryNote: 'Hoàn thành dạng Advantages/Disadvantages (Level 6.5 → 7.5)',
          drafts: {
            '01': 'In many countries, private corporations increasingly operate hospitals and clinics for financial profit. Although private healthcare can shorten waiting lists for affluent patients, I contend that its drawbacks regarding unequal access and distorted medical priorities clearly outweigh these advantages.',
            '02': 'Admittedly, private investment can upgrade medical equipment and reduce public hospital congestion. Profit-driven operators compete by renovating wards and scheduling rapid diagnostic scans, thereby relieving pressure on overloaded state clinics for patients who hold private insurance. For example, urban private clinics often offer same-day specialist consultations that public hospitals struggle to match.',
            '03': 'Nevertheless, commercializing healthcare undermines universal equity and encourages overtreatment. Because maximizing shareholder returns requires prioritizing high-margin procedures over low-profit preventive care, low-income families face catastrophic medical bills or delayed emergency treatment. Furthermore, fee-for-service incentives can tempt providers to recommend unnecessary diagnostic tests. For instance, public health studies indicate higher rates of elective procedures in predominantly for-profit hospital networks.',
            '04': 'In conclusion, while profit-oriented hospitals deliver faster convenience for wealthier citizens, the risks of two-tier inequality and profit-driven clinical decisions make this trend largely disadvantageous.',
            '06': 'Governments across many nations are shifting greater responsibility for financing university education onto students through tuition fees rather than public grants. While cost-sharing can expand university capacity, I believe the long-term disadvantages of student debt and restricted social mobility outweigh these benefits.\n\nOn the one hand, charging tuition provides universities with independent revenue to upgrade laboratories and recruit skilled researchers without straining public budgets. Moreover, students who pay directly for courses may approach academic deadlines with greater seriousness.\n\nOn the other hand, heavy student debt deters talented youths from lower-income families from pursuing demanding degrees. Graduates burdened with decades of loan repayments often delay buying homes, starting families, or choosing essential yet modestly paid careers such as teaching and community medicine. For instance, shortages of rural primary teachers have worsened in countries where university tuition rose sharply.\n\nIn conclusion, although tuition fees relieve short-term state budgets, pricing young people out of higher education creates lasting social and workforce drawbacks.',
          },
          brainstorm: {
            intro: 'Bối cảnh: Chính phủ chuyển gánh nặng học phí đại học sang sinh viên thay vì tài trợ công. Lập trường: Bất lợi về nợ sinh viên & bất bình đẳng vượt trội lợi ích ngân sách.',
            body1: '(P) Lợi ích ngân sách & động lực học tập. (A) Thu học phí tăng nguồn thu độc lập → (B) Đại học nâng cấp phòng thí nghiệm giảm gánh nặng thuế.',
            body2: '(P) Rào cản tiếp cận & lệch phân bổ nghề nghiệp. (A) Nợ học phí kéo dài nhiều năm → (B) Sinh viên nghèo e ngại ngành dài hạn hoặc tránh nghề thu nhập vừa như giáo viên/y tế cộng đồng → (C) Thiếu hụt nhân lực thiết yếu & giảm công bằng xã hội.',
            conclusion: 'Tóm lại: Tiết kiệm ngân sách ngắn hạn không bù đắp được tổn thất cơ hội học tập lâu dài.',
          },
        }),
        't3-cause-sol': makeCompleteProgress({
          topicId: 't3-cause-sol',
          approachId: 't3cs-enforcement-tech',
          vocabPrefix: 't3cs',
          vocabCount: 25,
          band: 7.5,
          stage08Score: 94,
          hoursOffset: lvl3ExtraHours,
          summaryNote: 'Hoàn thành dạng Causes & Solutions (Level 6.5 → 7.5)',
          drafts: {
            '01': 'Despite repeated public safety campaigns, reckless driving and traffic violations remain widespread on modern roads. This persistence stems from perceived impunity and aggressive time pressure, yet authorities can curb dangerous behavior through automated surveillance and graduated penalties.',
            '02': 'Two interrelated factors explain why educational advertisements alone fail to reform unsafe motorists. First, drivers routinely gamble on low detection rates when police patrols are sparse, treating minor speeding as harmless unless immediate sanctions follow. Second, urban rush-hour congestion and rigid delivery quotas encourage impatient overtaking and distracted phone use. For example, couriers facing strict punctuality penalties frequently accelerate through amber lights.',
            '03': 'Reversing this trend requires pairing certainty of punishment with better road design. Deploying AI-enabled speed and red-light cameras eliminates blind spots and issues automatic fines, while license demerit points and mandatory driver retraining deter repeat offenders before fatal collisions occur. For instance, metropolitan districts that installed average-speed cameras recorded steep drops in serious highway crashes within two years.',
            '04': 'In conclusion, motorists ignore warnings when enforcement feels optional; combining automated camera monitoring with strict license-point sanctions offers the most reliable solution.',
            '06': 'Overcrowding and rising housing costs in major metropolitan centers have become acute policy challenges worldwide. This trend arises mainly from uneven regional employment opportunities and speculative real estate demand, and can be mitigated through regional business incentives and expanded social housing.\n\nUrban overcrowding persists because high-paying industries, universities, and hospitals cluster heavily inside a few capital cities. Ambitious graduates migrate toward these hubs for career progression, driving intense competition for limited apartments while investors purchase spare units as speculative assets.\n\nTo ease this pressure, governments should pair regional decentralization with targeted housing supply. Offering tax incentives to firms relocating to secondary cities connected by high-speed rail distributes jobs more evenly, while zoning reforms and public affordable housing curb speculative price spikes. For example, European nations linking satellite towns with rapid commuter rail successfully eased downtown housing shortages.\n\nIn conclusion, urban congestion stems from job concentration and speculation, making regional investment and affordable housing expansion essential remedies.',
          },
          brainstorm: {
            intro: 'Bối cảnh: Đô thị lớn quá tải dân số & giá nhà leo thang. Nguyên nhân: Tập trung việc làm & đầu cơ bất động sản. Giải pháp: Phân bổ việc làm về đô thị vệ tinh + nhà ở xã hội.',
            body1: '(P) Tập trung cơ hội & đầu cơ. (A) Tập đoàn & trường lớn dồn vào vài đô thị → (B) Di dân ồ ạt + nhà đầu tư găm căn hộ → (C) Quá tải hạ tầng & đẩy giá thuê vượt thu nhập.',
            body2: '(P) Giải pháp giãn dân & kiểm soát nguồn cung. (A) Ưu đãi thuế cho công ty đặt tại thành phố vệ tinh kết nối tàu nhanh + xây nhà ở xã hội → (B) Giảm áp lực cầu tại lõi đô thị → (C) Ổn định giá nhà & chất lượng sống.',
            conclusion: 'Tóm lại: Kết hợp phát triển vùng vệ tinh với mở rộng nhà ở vừa túi tiền giúp giải tỏa áp lực đô thị bền vững.',
          },
        }),
      };
    })(),
    },
  };
}

const FAKE_SAMPLE_IDS = new Set(['learner-sample-hoang-nam', 'learner-sample-thao-vy']);
const FAKE_SAMPLE_EMAILS = new Set([
  'hoangnam.study@gmail.com',
  'thaovy.ielts@gmail.com',
  'hoangnam.ielts@gmail.com',
  'thaovy.writing@gmail.com',
]);

function seedDatabase(): StudioDatabase {
  const demoLearner = buildFilledDemoLearner();
  return {
    learners: [demoLearner],
    deletedLearners: [],
    customTopics: [],
  };
}

let inMemoryDbCache: StudioDatabase | null = null;
let sourceSeedMergedOnce = false;

function ensureDatabase(): StudioDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch {
    // Ignore directory creation errors if running in constrained read-only env
  }

  if (!fs.existsSync(DB_PATH)) {
    if (IS_VERCEL && inMemoryDbCache) {
      saveDatabase(inMemoryDbCache);
      return inMemoryDbCache;
    }
    if (IS_VERCEL && fs.existsSync(SOURCE_DB_PATH)) {
      try {
        fs.copyFileSync(SOURCE_DB_PATH, DB_PATH);
      } catch {
        // Fallback to reading SOURCE_DB_PATH directly below
      }
    }
    if (!fs.existsSync(DB_PATH) && !IS_VERCEL) {
      const initial = seedDatabase();
      saveDatabase(initial);
      return initial;
    }
  }

  const readPath = fs.existsSync(DB_PATH)
    ? DB_PATH
    : IS_VERCEL && fs.existsSync(SOURCE_DB_PATH)
      ? SOURCE_DB_PATH
      : '';

  if (!readPath) {
    const initial = inMemoryDbCache || seedDatabase();
    saveDatabase(initial);
    return initial;
  }

  try {
    const raw = fs.readFileSync(readPath, 'utf8');
    const parsed = JSON.parse(raw) as StudioDatabase;
    const rawLearners = Array.isArray(parsed.learners) ? parsed.learners : [];
    let mutated = false;

    const filteredRaw = rawLearners.filter((l) => {
      const em = String(l.email || '').trim().toLowerCase();
      if (FAKE_SAMPLE_IDS.has(l.id) || FAKE_SAMPLE_EMAILS.has(em)) {
        mutated = true;
        return false;
      }
      return true;
    });

    let learners = filteredRaw.map((l) => {
      if (l.id === 'learner-demo-minh-anh' || l.id === 'learner-demo-thanh-nam' || l.isDemo) {
        const progAi = l.topicProgress?.['topic-ai-automation'];
        const progEnv = l.topicProgress?.['topic-env-tax'];
        const progEdu = l.topicProgress?.['topic-edu-practical'];
        const progT3Adv = l.topicProgress?.['t3-adv-disadv'];
        const progT3Cs = l.topicProgress?.['t3-cause-sol'];
        const progT2Pn = l.topicProgress?.['t2-pos-neg'];
        const progT2Cs = l.topicProgress?.['t2-cause-sol'];
        const isLegacyDemoIdentity =
          l.id !== 'learner-demo-thanh-nam' || l.fullName !== 'Nguyễn Thành Nam';
        const isUnpromotedLegacyDemo =
          normalizeIeltsBand(l.targetBand || 7.5) === 7.5 &&
          normalizeIeltsBand(l.currentBand || 6.0) === 6.0 &&
          (!l.levelHistory || l.levelHistory.length === 0);
        const isBaseDemoBand =
          normalizeIeltsBand(l.targetBand || 7.5) === 7.5 &&
          normalizeIeltsBand(l.currentBand || 6.5) === 6.5;
        if (
          isLegacyDemoIdentity ||
          isUnpromotedLegacyDemo ||
          (isBaseDemoBand &&
            (Object.keys(progAi?.evaluations || {}).length < 6 ||
              !progAi?.stage07Report ||
              !progAi?.stage06Brainstorm ||
              !progEnv?.evaluations?.['06'] ||
              !progEdu?.evaluations?.['06'] ||
              !progT3Adv?.evaluations?.['06'] ||
              !progT3Cs?.evaluations?.['06'] ||
              !progT2Pn?.evaluations?.['06'] ||
              !progT2Cs?.evaluations?.['06'] ||
              !l.levelHistory?.length))
        ) {
          mutated = true;
          return buildFilledDemoLearner(l.createdAt);
        }
      }
      const normalizedTarget = normalizeIeltsBand(l.targetBand || 7.0);
      const fallbackCurrent = Math.max(4.5, normalizeIeltsBand(normalizedTarget - 1.0));
      const normalizedCurrent =
        typeof l.currentBand === 'number' && Number.isFinite(l.currentBand)
          ? Math.min(8.5, normalizeIeltsBand(l.currentBand))
          : fallbackCurrent;
      const rawAccess = String(l.accessStatus || '').trim().toLowerCase();
      let resolvedAccessStatus = l.accessStatus;
      if (!rawAccess || rawAccess === 'approved') {
        resolvedAccessStatus = 'active';
        mutated = true;
      }
      const baseNormalized: LearnerProfile = {
        ...l,
        accessStatus: resolvedAccessStatus,
        currentBand: normalizedCurrent,
        targetBand: Math.min(
          getMaxAllowedTargetBand(normalizedCurrent),
          Math.max(normalizedCurrent + 0.5, normalizedTarget)
        ),
      };
      const repairedEntry = repairLearnerConsistency(baseNormalized, [
        ...BUILTIN_TOPICS,
        ...(Array.isArray(parsed.customTopics) ? parsed.customTopics : []),
      ]);
      if (repairedEntry.repaired) {
        mutated = true;
      }
      return repairedEntry.learner;
    });

    if (!learners.some((l) => l.id === 'learner-demo-thanh-nam' || l.isDemo)) {
      learners = [buildFilledDemoLearner(), ...learners];
      mutated = true;
    }

    // Ensure non-deleted learners with updated seed progress in SOURCE_DB_PATH are merged once into runtime DB (e.g., warm Vercel /tmp)
    if (!sourceSeedMergedOnce && readPath === DB_PATH && fs.existsSync(SOURCE_DB_PATH)) {
      sourceSeedMergedOnce = true;
      try {
        const sourceParsed = JSON.parse(fs.readFileSync(SOURCE_DB_PATH, 'utf8')) as StudioDatabase;
        const deletedList = Array.isArray(parsed.deletedLearners) ? parsed.deletedLearners : [];
        const deletedIdsSet = new Set(deletedList.map((d) => d.id).filter(Boolean));
        const deletedEmailsSet = new Set(
          deletedList.map((d) => String(d.email || '').trim().toLowerCase()).filter(Boolean)
        );
        const allTopicsForRepair = [
          ...BUILTIN_TOPICS,
          ...(Array.isArray(parsed.customTopics) ? parsed.customTopics : []),
        ];
        for (const seedLearner of sourceParsed.learners || []) {
          if (!seedLearner || seedLearner.isDemo) continue;
          const seedEmail = String(seedLearner.email || '').trim().toLowerCase();
          if (
            deletedIdsSet.has(seedLearner.id) ||
            (seedEmail && deletedEmailsSet.has(seedEmail))
          ) {
            continue;
          }
          const existingIdx = learners.findIndex(
            (l) => l.id === seedLearner.id || (seedEmail && l.email.trim().toLowerCase() === seedEmail)
          );
          if (existingIdx < 0) {
            learners.push(repairLearnerConsistency(seedLearner, allTopicsForRepair).learner);
            mutated = true;
          } else {
            const current = learners[existingIdx];
            const seedHasMore =
              new Date(seedLearner.lastActiveAt || 0).getTime() >
                new Date(current.lastActiveAt || 0).getTime() ||
              Object.keys(seedLearner.topicProgress?.[seedLearner.activeTopicId]?.evaluations || {})
                .length >
                Object.keys(current.topicProgress?.[current.activeTopicId]?.evaluations || {}).length;
            if (seedHasMore) {
              learners[existingIdx] = repairLearnerConsistency(
                mergeLearnerProfiles(current, seedLearner),
                allTopicsForRepair
              ).learner;
              mutated = true;
            }
          }
        }
      } catch {
        // ignore source seed read error
      }
    }

    const result: StudioDatabase = {
      learners,
      deletedLearners: Array.isArray(parsed.deletedLearners) ? parsed.deletedLearners : [],
      customTopics: Array.isArray(parsed.customTopics) ? parsed.customTopics : [],
    };

    inMemoryDbCache = result;
    if (mutated || (IS_VERCEL && readPath !== DB_PATH)) {
      saveDatabase(result);
    }
    return result;
  } catch {
    const fallback = inMemoryDbCache || seedDatabase();
    saveDatabase(fallback);
    return fallback;
  }
}

function saveDatabase(db: StudioDatabase): void {
  inMemoryDbCache = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const serialized = JSON.stringify(db, null, 2);
    const tmpPath = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, DB_PATH);
  } catch (err) {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
    } catch {
      console.warn('[DB Save Fallback] Using in-memory DB cache:', err instanceof Error ? err.message : String(err));
    }
  }
}

function verifyOwnerCredentials(email: string, password: string): boolean {
  if (email.trim().toLowerCase() !== OWNER_EMAIL) {
    return false;
  }
  const envPasscode = process.env.OWNER_PASSCODE?.trim().replace(/^["']|["']$/g, '');
  if (envPasscode) {
    const a = Buffer.from(password, 'utf8');
    const b = Buffer.from(envPasscode, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const derived = crypto.scryptSync(password, OWNER_SALT, 64);
  const expected = Buffer.from(OWNER_HASH_HEX, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

function createOwnerToken(): string {
  const secret = getSessionSecret();
  const payload = Buffer.from(
    JSON.stringify({
      email: OWNER_EMAIL,
      role: 'owner',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyOwnerToken(token: string): boolean {
  if (!token || revokedTokens.has(token)) {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [payload, sig] = parts;
  const secret = getSessionSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      role?: string;
      exp?: number;
    };
    return (
      decoded.role === 'owner' &&
      decoded.email === OWNER_EMAIL &&
      typeof decoded.exp === 'number' &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

async function verifyFirebaseOwnerIdToken(
  idToken: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const apiKey = getFirebaseApiKey();
  if (!idToken || typeof idToken !== 'string' || !apiKey) {
    return { ok: false, status: 400, error: 'Thiếu mã xác thực Google Chính chủ.' };
  }
  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!verifyRes.ok) {
      return { ok: false, status: 401, error: 'Phiên đăng nhập Google Chính chủ không hợp lệ.' };
    }
    const data = (await verifyRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    const verifiedEmail = (user?.email || '').trim().toLowerCase();
    if (!user?.emailVerified || verifiedEmail !== OWNER_EMAIL) {
      return { ok: false, status: 403, error: 'Tài khoản Google này không phải email Chính chủ.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, status: 502, error: 'Không thể xác minh tài khoản Google Chính chủ lúc này.' };
  }
}

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

async function requireOwner(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (verifyOwnerToken(token)) {
      next();
      return;
    }

    const fbHeader = req.headers['x-firebase-id-token'];
    const firebaseIdToken =
      typeof fbHeader === 'string' && fbHeader.trim()
        ? fbHeader.trim()
        : token.split('.').length === 3
          ? token
          : '';

    if (firebaseIdToken) {
      const fbCheck = await verifyFirebaseOwnerIdToken(firebaseIdToken);
      if (fbCheck.ok) {
        res.setHeader('X-Refreshed-Owner-Token', createOwnerToken());
        next();
        return;
      }
    }

    res.status(401).json({ error: 'Phiên đăng nhập Chính chủ không hợp lệ hoặc đã hết hạn.' });
  } catch (err) {
    next(err);
  }
}

function getGeminiClient(): GoogleGenAI {
  const rawKey = process.env.GEMINI_API_KEY || '';
  const apiKey = rawKey.trim().replace(/^["']|["']$/g, '');
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY chưa được cấu hình trong biến môi trường (Vercel Environment Variables hoặc Settings > Secrets).'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function parseGeminiJson<T>(rawText: string | undefined): T {
  const raw = typeof rawText === 'string' ? rawText.trim() : '';
  if (!raw) {
    throw new Error('Gemini AI trả về phản hồi rỗng. Vui lòng thử lại.');
  }
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned.startsWith('{') && !cleaned.startsWith('[')) {
    const objMatch = cleaned.match(/\{[\s\S]*\}/);
    if (!objMatch) {
      throw new Error('Phản hồi từ Gemini AI không đúng định dạng JSON.');
    }
    return JSON.parse(objMatch[0]) as T;
  }

  return JSON.parse(cleaned) as T;
}

function withPromiseTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`timeout:${label} exceeded ${timeoutMs}ms`));
    }, timeoutMs);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    config: Record<string, unknown>;
  }
) {
  const modelsToTry = IS_VERCEL
    ? [
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, timeoutMs: 26000 },
        { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 24000 },
      ]
    : [
        { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW, timeoutMs: 45000 },
        { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 35000 },
      ];

  let lastError: unknown;
  for (let i = 0; i < modelsToTry.length; i++) {
    const { model, thinkingLevel, timeoutMs } = modelsToTry[i];
    try {
      const response = await withPromiseTimeout(
        ai.models.generateContent({
          model,
          contents: params.contents,
          config: {
            ...params.config,
            thinkingConfig: { thinkingLevel },
          },
        }),
        timeoutMs,
        model
      );
      if (response.text && response.text.trim().length > 0) {
        return response;
      }
      lastError = new Error(`Model ${model} trả về phản hồi rỗng.`);
    } catch (err) {
      lastError = err;
      const errText = err instanceof Error ? err.message : String(err);
      if (/API_KEY_INVALID|API key not valid|PERMISSION_DENIED|401|403/i.test(errText)) {
        throw new Error('GEMINI_API_KEY không hợp lệ hoặc không có quyền truy cập Gemini API.');
      }
      const isTransient =
        /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|timeout|empty/i.test(errText);
      console.warn(
        `[Gemini Fallback] ${model} failed (${isTransient ? 'transient' : 'error'}):`,
        errText.slice(0, 180)
      );
      if (i < modelsToTry.length - 1) {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
  }

  const rawMsg = lastError instanceof Error ? lastError.message : 'Lỗi kết nối Gemini AI.';
  if (/503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|timeout/i.test(rawMsg)) {
    throw new Error('Máy chủ chấm điểm AI đang quá tải hoặc chậm phản hồi. Vui lòng bấm Thử chấm AI lại sau vài giây.');
  }
  throw lastError instanceof Error ? lastError : new Error(rawMsg);
}

interface AiJobEntry {
  status: 'pending' | 'done' | 'error';
  result?: unknown;
  error?: string;
  createdAt: number;
}

const aiJobs = new Map<string, AiJobEntry>();

function createAsyncAiJob<T>(task: () => Promise<T>): string {
  const now = Date.now();
  for (const [id, entry] of aiJobs.entries()) {
    if (now - entry.createdAt > 15 * 60 * 1000) {
      aiJobs.delete(id);
    }
  }
  const jobId = crypto.randomUUID();
  aiJobs.set(jobId, { status: 'pending', createdAt: now });
  task()
    .then((result) => {
      aiJobs.set(jobId, { status: 'done', result, createdAt: now });
    })
    .catch((err) => {
      const msg = err instanceof Error ? err.message : 'Lỗi xử lý Gemini AI.';
      console.error('[AI Async Job Error]', err);
      aiJobs.set(jobId, { status: 'error', error: msg, createdAt: now });
    });
  return jobId;
}

function roundToHalfBand(val: number): number {
  const clamped = Math.max(3.5, Math.min(9.0, val));
  return Math.round((clamped + 1e-9) * 2) / 2;
}

function summarizeLearner(learner: LearnerProfile): QuickLearnerSummary {
  const activeProg = learner.topicProgress[learner.activeTopicId];
  const stageOrder: StageId[] = ['00A', '00B', '01', '02', '03', '04', '05', '06', '07', '08'];
  let highestStage: StageId = activeProg?.unlockedStage || '00A';
  let latestBand: number | undefined;

  if (activeProg) {
    const evals = Object.values(activeProg.evaluations || {}).filter(Boolean) as StageEvaluation[];
    if (evals.length > 0) {
      evals.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
      latestBand = evals[0].scores.overallBand;
    }
    if (!stageOrder.includes(highestStage)) {
      highestStage = '00A';
    }
  }

  return {
    id: learner.id,
    fullName: learner.fullName,
    email: learner.email,
    dob: learner.dob,
    currentBand: learner.currentBand,
    targetBand: learner.targetBand,
    isDemo: learner.isDemo,
    lastActiveAt: learner.lastActiveAt,
    activeTopicId: learner.activeTopicId,
    highestStage,
    latestOverallBand: latestBand,
  };
}

async function forwardLeadToAppsScript(payload: {
  action: 'register' | 'login' | 'progress' | 'admin_access' | 'delete_learner';
  fullName: string;
  email: string;
  dob: string;
  currentBand: number;
  targetBand: number;
  learnerId: string;
  timestamp?: string;
  activeTopicId?: string;
  activeTopicTitle?: string;
  unlockedStage?: string;
  quizPassed100?: boolean;
  completedEvalCount?: number;
  latestOverallBand?: number | null;
  stageSummary?: string;
  accessStatus?: LearnerAccessStatus;
  expiresAt?: string;
  grantedMonths?: number;
}): Promise<boolean> {
  const webhookUrl = getAppsScriptWebhookUrl();
  if (!webhookUrl) return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(webhookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp: payload.timestamp || new Date().toISOString(),
        source: 'trainers-for-writing-task-02',
        ...payload,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch (err) {
    console.warn('[Apps Script Webhook] Không thể gửi dữ liệu (bỏ qua để không chặn đăng nhập):', err);
    return false;
  }
}

async function callAppsScriptAdminGet(params: {
  action: 'grant_months' | 'approve' | 'lock' | 'unlock' | 'delete';
  email: string;
  learnerId: string;
  months?: number;
  expiresAt?: string;
  grantedMonths?: number;
}): Promise<boolean> {
  const webhookUrl = getAppsScriptWebhookUrl();
  if (!webhookUrl) return false;
  try {
    const sep = webhookUrl.includes('?') ? '&' : '?';
    const qs = new URLSearchParams({
      action: params.action,
      email: params.email.trim().toLowerCase(),
      learnerId: params.learnerId,
      t: String(Date.now()),
    });
    if (params.months !== undefined) {
      qs.set('months', String(params.months));
    }
    if (params.expiresAt !== undefined) {
      qs.set('expiresAt', params.expiresAt);
    }
    if (params.grantedMonths !== undefined) {
      qs.set('grantedMonths', String(params.grantedMonths));
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(`${webhookUrl}${sep}${qs.toString()}`, {
      redirect: 'follow',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

function createApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Ensure /api/* responses default to JSON content type
  app.use('/api', (_req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
  });

  // Ensure DB exists on startup (wrapped safely for serverless)
  try {
    ensureDatabase();
  } catch (err) {
    console.warn('[Startup DB Warning]', err instanceof Error ? err.message : String(err));
  }

  // Health check
  app.get('/api/health', (_req, res) => {
    const rawKey = (process.env.GEMINI_API_KEY || '').trim().replace(/^["']|["']$/g, '');
    res.json({
      ok: true,
      system: 'trainers-for-writing-task-02',
      runtime: IS_VERCEL ? 'vercel' : 'node',
      nodeVersion: process.version,
      geminiConfigured: Boolean(rawKey && rawKey !== 'MY_GEMINI_API_KEY'),
      sheetConfigured: Boolean(getAppsScriptWebhookUrl()),
    });
  });

  // Custom topics
  app.get('/api/topics/custom', (_req, res) => {
    const db = ensureDatabase();
    res.json({ topics: db.customTopics });
  });

  // Learner quick list for Quick Re-login cards
  app.get('/api/learners/quick-list', (_req, res) => {
    const db = ensureDatabase();
    const summaries = [...db.learners]
      .sort((a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime())
      .map(summarizeLearner);
    res.json({ learners: summaries });
  });

async function fetchLearnerRowFromSheet(
  email?: string,
  learnerId?: string
): Promise<LearnerProfile | null> {
  const webhookUrl = getAppsScriptWebhookUrl();
  if (!webhookUrl) return null;
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanId = (learnerId || '').trim();
  if (!cleanEmail && !cleanId) return null;
  try {
    const sep = webhookUrl.includes('?') ? '&' : '?';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`${webhookUrl}${sep}action=list&t=${Date.now()}`, {
      redirect: 'follow',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as { learners?: Record<string, unknown>[] };
    if (!Array.isArray(data.learners)) return null;
    const parsed = data.learners
      .map((r) => sheetRowToLearnerProfile(r))
      .filter((l): l is LearnerProfile => Boolean(l));
    const match = parsed.find(
      (l) =>
        (cleanId && l.id === cleanId) ||
        (cleanEmail && l.email.trim().toLowerCase() === cleanEmail)
    );
    return match || null;
  } catch {
    return null;
  }
}

function mergeClientProgressIntoLearner(
  target: LearnerProfile,
  clientSnapshot?: Partial<LearnerProfile> | null
): LearnerProfile {
  if (!clientSnapshot || typeof clientSnapshot !== 'object') {
    return target;
  }
  const snapshotAsProfile: LearnerProfile = {
    ...target,
    ...(clientSnapshot.ownerUid ? { ownerUid: clientSnapshot.ownerUid } : {}),
    activeTopicId:
      typeof clientSnapshot.activeTopicId === 'string' && clientSnapshot.activeTopicId.trim()
        ? clientSnapshot.activeTopicId.trim()
        : target.activeTopicId,
    lastActiveAt:
      typeof clientSnapshot.lastActiveAt === 'string' && clientSnapshot.lastActiveAt
        ? clientSnapshot.lastActiveAt
        : target.lastActiveAt,
    topicProgress:
      clientSnapshot.topicProgress && typeof clientSnapshot.topicProgress === 'object'
        ? clientSnapshot.topicProgress
        : {},
    ...(Array.isArray(clientSnapshot.levelHistory)
      ? { levelHistory: clientSnapshot.levelHistory }
      : {}),
  };
  const merged = mergeLearnerProfiles(target, snapshotAsProfile);
  // Keep server authoritative access status & identity
  return {
    ...merged,
    id: target.id,
    ...(target.ownerUid || clientSnapshot.ownerUid
      ? { ownerUid: target.ownerUid || clientSnapshot.ownerUid }
      : {}),
    fullName: target.fullName,
    email: target.email,
    dob: target.dob,
    accessStatus: target.accessStatus,
    expiresAt: target.expiresAt,
    grantedMonths: target.grantedMonths,
    accessUpdatedAt: target.accessUpdatedAt,
  };
}

  // Learner login / register / quick re-login
  app.post('/api/learners/login', asyncHandler(async (req, res) => {
    const {
      fullName,
      email,
      dob,
      currentBand,
      targetBand,
      learnerId,
      skipWebhook,
      clientSnapshot,
    } = req.body as {
      fullName?: string;
      email?: string;
      dob?: string;
      currentBand?: number;
      targetBand?: number;
      learnerId?: string;
      skipWebhook?: boolean;
      clientSnapshot?: Partial<LearnerProfile>;
    };

    const db = ensureDatabase();

    if (learnerId) {
      const deletedList = db.deletedLearners || [];
      if (deletedList.some((d) => d.id === learnerId)) {
        res.status(410).json({ error: 'Hồ sơ học viên này đã bị giáo viên xóa vĩnh viễn.', deleted: true });
        return;
      }
      const idx = db.learners.findIndex((l) => l.id === learnerId);
      let found = idx >= 0 ? db.learners[idx] : undefined;

      const fallbackEmail = (
        clientSnapshot?.email ||
        (typeof email === 'string' ? email : '')
      )
        .trim()
        .toLowerCase();
      if (!found && fallbackEmail) {
        // Recover by email across ephemeral Vercel /tmp cold starts or mismatched Firebase UIDs
        if (deletedList.some((d) => d.email.toLowerCase() === fallbackEmail)) {
          res.status(410).json({ error: 'Hồ sơ học viên này đã bị giáo viên xóa vĩnh viễn.', deleted: true });
          return;
        }
        const byEmailIdx = db.learners.findIndex((l) => l.email.toLowerCase() === fallbackEmail);
        if (byEmailIdx >= 0) {
          found = db.learners[byEmailIdx];
        }
      }

      if (!found && !clientSnapshot?.isDemo) {
        const cleanEmailSnap = clientSnapshot?.email?.trim().toLowerCase() || '';
        const sheetRecovered = await fetchLearnerRowFromSheet(cleanEmailSnap, learnerId);
        if (sheetRecovered) {
          const sheetEmailLower = sheetRecovered.email.trim().toLowerCase();
          if (
            deletedList.some(
              (d) =>
                d.id === sheetRecovered.id ||
                (sheetEmailLower && d.email.toLowerCase() === sheetEmailLower)
            )
          ) {
            res.status(410).json({ error: 'Hồ sơ học viên này đã bị giáo viên xóa vĩnh viễn.', deleted: true });
            return;
          }
          found = sheetRecovered;
          db.learners.push(found);
        } else if (clientSnapshot?.email && clientSnapshot?.fullName) {
          const nowIso = new Date().toISOString();
          const firstTopic =
            getRequiredTopicsForLevel(BUILTIN_TOPICS, Number(clientSnapshot.targetBand) || 6.5)[0] ||
            BUILTIN_TOPICS[0];
          found = {
            id: learnerId,
            ...(clientSnapshot.ownerUid ? { ownerUid: clientSnapshot.ownerUid } : {}),
            fullName: clientSnapshot.fullName,
            email: cleanEmailSnap,
            dob: clientSnapshot.dob || '',
            currentBand: Number(clientSnapshot.currentBand) || 5.5,
            targetBand: Number(clientSnapshot.targetBand) || 6.5,
            isDemo: false,
            accessStatus: clientSnapshot.accessStatus || 'pending',
            expiresAt: clientSnapshot.expiresAt || '',
            grantedMonths: Number(clientSnapshot.grantedMonths) || 0,
            ...(clientSnapshot.accessUpdatedAt ? { accessUpdatedAt: clientSnapshot.accessUpdatedAt } : {}),
            createdAt: clientSnapshot.createdAt || nowIso,
            lastActiveAt: clientSnapshot.lastActiveAt || nowIso,
            activeTopicId: clientSnapshot.activeTopicId || firstTopic.id,
            topicProgress: clientSnapshot.topicProgress || {},
            ...(Array.isArray(clientSnapshot.levelHistory)
              ? { levelHistory: clientSnapshot.levelHistory }
              : {}),
          };
          db.learners.push(found);
        }
      }

      if (!found) {
        res.status(404).json({ error: 'Không tìm thấy hồ sơ học viên này.' });
        return;
      }

      let resolved = found;
      if (!resolved.isDemo) {
        if (clientSnapshot) {
          resolved = mergeClientProgressIntoLearner(resolved, clientSnapshot);
        }
        if (!hasMeaningfulLearnerProgress(resolved)) {
          const sheetRecovered = await fetchLearnerRowFromSheet(resolved.email, resolved.id);
          if (sheetRecovered) {
            resolved = mergeLearnerProfiles(resolved, sheetRecovered);
          }
        }
        const repairedRes = repairLearnerConsistency(resolved, [
          ...BUILTIN_TOPICS,
          ...(db.customTopics || []),
        ]);
        resolved = repairedRes.learner;
      }
      resolved.lastActiveAt = new Date().toISOString();
      const targetIdx = db.learners.findIndex((l) => l.id === resolved.id);
      if (targetIdx >= 0) {
        db.learners[targetIdx] = resolved;
      } else {
        db.learners.push(resolved);
      }
      saveDatabase(db);
      res.json({ learner: resolved });
      return;
    }

    const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanDob = typeof dob === 'string' ? dob.trim() : '';
    const cleanCurrentBand = Math.min(8.5, normalizeIeltsBand(Number(currentBand) || 5.5));
    const maxAllowedTarget = getMaxAllowedTargetBand(cleanCurrentBand);
    const parsedTarget = normalizeIeltsBand(Number(targetBand) || Math.min(9.0, cleanCurrentBand + 1.0));

    if (!cleanName || !cleanEmail || !cleanDob) {
      res.status(400).json({ error: 'Vui lòng nhập đầy đủ Họ tên, Gmail và Ngày sinh.' });
      return;
    }

    if (parsedTarget <= cleanCurrentBand || parsedTarget > maxAllowedTarget) {
      res.status(400).json({
        error: `Từ Band hiện tại ${cleanCurrentBand.toFixed(1)}, bạn chỉ được đặt Band mục tiêu từ ${(cleanCurrentBand + 0.5).toFixed(1)} đến tối đa ${maxAllowedTarget.toFixed(1)}.`,
      });
      return;
    }

    const existingIdx = db.learners.findIndex((l) => l.email.toLowerCase() === cleanEmail);
    if (existingIdx >= 0) {
      let existing = db.learners[existingIdx];
      if (clientSnapshot) {
        existing = mergeClientProgressIntoLearner(existing, clientSnapshot);
      }
      if (!hasMeaningfulLearnerProgress(existing)) {
        const sheetRecovered = await fetchLearnerRowFromSheet(cleanEmail, existing.id);
        if (sheetRecovered) {
          existing = mergeLearnerProfiles(existing, sheetRecovered);
        }
      }

      const existingCurrent = normalizeIeltsBand(existing.currentBand);
      const existingTarget = normalizeIeltsBand(existing.targetBand);
      const wantsHigherLevel =
        cleanCurrentBand > existingCurrent || parsedTarget > existingTarget;

      if (wantsHigherLevel) {
        const requiredTopics = getRequiredTopicsForLevel(BUILTIN_TOPICS, existingTarget);
        const mastery = evaluateAllTopicsBandMastery(existing, requiredTopics);
        const hasPassedStage08 = Object.values(existing.topicProgress || {}).some(
          (p) => Boolean(p?.stage08Review?.passed90)
        );
        if (!mastery.allTypesMetBand || !hasPassedStage08) {
          res.status(400).json({
            error: `Không thể tăng level cho hồ sơ ${existing.email}: bạn mới đạt ${mastery.completedCount}/${mastery.totalCount} dạng bài ở mốc Band ${existingCurrent.toFixed(1)} → ${existingTarget.toFixed(1)}. Hãy nhập đúng mốc Band hiện tại (${existingCurrent.toFixed(1)} → ${existingTarget.toFixed(1)}) để đăng nhập học tiếp.`,
          });
          return;
        }
      }

      existing.fullName = cleanName;
      existing.dob = cleanDob;
      if (!existing.accessStatus || String(existing.accessStatus).toLowerCase() === 'approved') {
        existing.accessStatus = 'active';
      }
      existing = repairLearnerConsistency(existing, [
        ...BUILTIN_TOPICS,
        ...(db.customTopics || []),
      ]).learner;
      existing.lastActiveAt = new Date().toISOString();
      db.learners[existingIdx] = existing;
      saveDatabase(db);
      if (!skipWebhook) {
        void forwardLeadToAppsScript({
          action: 'login',
          fullName: existing.fullName,
          email: existing.email,
          dob: existing.dob,
          currentBand: existing.currentBand,
          targetBand: existing.targetBand,
          learnerId: existing.id,
        });
      }
      res.json({ learner: existing });
      return;
    }

    const now = new Date().toISOString();
    const firstTopic = getRequiredTopicsForLevel(BUILTIN_TOPICS, parsedTarget)[0] || BUILTIN_TOPICS[0];
    const hasReturningClientIdentity = Boolean(
      clientSnapshot?.id &&
        /^[a-zA-Z0-9_-]{4,128}$/.test(clientSnapshot.id) &&
        !clientSnapshot.isDemo
    );

    const sheetRecoveredNew = await fetchLearnerRowFromSheet(cleanEmail, clientSnapshot?.id);
    let newLearner: LearnerProfile;

    if (sheetRecoveredNew) {
      newLearner = {
        ...sheetRecoveredNew,
        id: hasReturningClientIdentity ? String(clientSnapshot!.id) : sheetRecoveredNew.id,
        ...(clientSnapshot?.ownerUid ? { ownerUid: clientSnapshot.ownerUid } : {}),
        fullName: cleanName,
        email: cleanEmail,
        dob: cleanDob,
        lastActiveAt: now,
      };
    } else {
      newLearner = {
        id: hasReturningClientIdentity
          ? String(clientSnapshot!.id)
          : `learner-${crypto.randomUUID().slice(0, 8)}`,
        ...(clientSnapshot?.ownerUid ? { ownerUid: clientSnapshot.ownerUid } : {}),
        fullName: cleanName,
        email: cleanEmail,
        dob: cleanDob,
        currentBand:
          hasReturningClientIdentity && typeof clientSnapshot?.currentBand === 'number'
            ? normalizeIeltsBand(clientSnapshot.currentBand)
            : cleanCurrentBand,
        targetBand:
          hasReturningClientIdentity && typeof clientSnapshot?.targetBand === 'number'
            ? normalizeIeltsBand(clientSnapshot.targetBand)
            : parsedTarget,
        isDemo: false,
        accessStatus:
          hasReturningClientIdentity &&
          clientSnapshot &&
          (clientSnapshot.accessUpdatedAt ||
            clientSnapshot.expiresAt ||
            (clientSnapshot.accessStatus && clientSnapshot.accessStatus !== 'pending'))
            ? clientSnapshot.accessStatus || 'pending'
            : 'pending',
        expiresAt:
          hasReturningClientIdentity && clientSnapshot?.expiresAt
            ? clientSnapshot.expiresAt
            : '',
        grantedMonths:
          hasReturningClientIdentity && typeof clientSnapshot?.grantedMonths === 'number'
            ? clientSnapshot.grantedMonths
            : 0,
        ...(hasReturningClientIdentity && clientSnapshot?.accessUpdatedAt
          ? { accessUpdatedAt: clientSnapshot.accessUpdatedAt }
          : {}),
        createdAt: clientSnapshot?.createdAt || now,
        lastActiveAt: now,
        activeTopicId: firstTopic.id,
        topicProgress: {
          [firstTopic.id]: createInitialTopicProgress(
            firstTopic.id,
            firstTopic.approaches[0]?.id || ''
          ),
        },
        ...(Array.isArray(clientSnapshot?.levelHistory)
          ? { levelHistory: clientSnapshot.levelHistory }
          : {}),
      };
    }

    if (clientSnapshot) {
      newLearner = mergeClientProgressIntoLearner(newLearner, clientSnapshot);
    }
    newLearner = repairLearnerConsistency(newLearner, [
      ...BUILTIN_TOPICS,
      ...(db.customTopics || []),
    ]).learner;

    if (Array.isArray(db.deletedLearners) && db.deletedLearners.length > 0) {
      db.deletedLearners = db.deletedLearners.filter(
        (d) => d.email.toLowerCase() !== cleanEmail
      );
    }
    db.learners.push(newLearner);
    saveDatabase(db);
    if (!skipWebhook) {
      void forwardLeadToAppsScript({
        action: 'register',
        fullName: newLearner.fullName,
        email: newLearner.email,
        dob: newLearner.dob,
        currentBand: newLearner.currentBand,
        targetBand: newLearner.targetBand,
        learnerId: newLearner.id,
        accessStatus: newLearner.accessStatus || 'pending',
        expiresAt: newLearner.expiresAt || '',
        grantedMonths: newLearner.grantedMonths || 0,
      });
    }
    res.json({ learner: newLearner });
  }));

  // Demo profile loader (always returns the fully populated realistic 2-level Demo learner)
  app.post('/api/learners/demo', (req, res) => {
    const db = ensureDatabase();
    const forceReset = Boolean((req.body as { reset?: boolean } | undefined)?.reset);
    let idx = db.learners.findIndex(
      (l) => l.isDemo || l.id === 'learner-demo-thanh-nam' || l.id === 'learner-demo-minh-anh'
    );
    if (idx < 0) {
      const seeded = buildFilledDemoLearner();
      db.learners.unshift(seeded);
      idx = 0;
    } else {
      const existing = db.learners[idx];
      const progAi = existing.topicProgress?.['topic-ai-automation'];
      const progEnv = existing.topicProgress?.['topic-env-tax'];
      const progEdu = existing.topicProgress?.['topic-edu-practical'];
      const progT3Adv = existing.topicProgress?.['t3-adv-disadv'];
      const progT3Cs = existing.topicProgress?.['t3-cause-sol'];
      const progT2Pn = existing.topicProgress?.['t2-pos-neg'];
      const progT2Cs = existing.topicProgress?.['t2-cause-sol'];
      const isBaseDemoBand =
        normalizeIeltsBand(existing.targetBand || 7.5) === 7.5 &&
        normalizeIeltsBand(existing.currentBand || 6.5) === 6.5;
      if (
        forceReset ||
        existing.fullName !== 'Nguyễn Thành Nam' ||
        (isBaseDemoBand &&
          (Object.keys(progAi?.evaluations || {}).length < 6 ||
            !progAi?.stage07Report ||
            !progAi?.stage06Brainstorm ||
            !progEnv?.evaluations?.['06'] ||
            !progEdu?.evaluations?.['06'] ||
            !progT3Adv?.evaluations?.['06'] ||
            !progT3Cs?.evaluations?.['06'] ||
            !progT2Pn?.evaluations?.['06'] ||
            !progT2Cs?.evaluations?.['06'] ||
            !existing.levelHistory?.length))
      ) {
        db.learners[idx] = buildFilledDemoLearner(existing.createdAt);
      }
    }
    const demo = db.learners[idx];
    demo.lastActiveAt = new Date().toISOString();
    saveDatabase(db);
    res.json({ learner: demo });
  });

  // Auto-sync learner progress (monotonic merge + cold-start rehydration)
  app.put('/api/learners/:id/sync', (req, res) => {
    const { id } = req.params;
    const { activeTopicId, topicProgress, levelHistory, learnerProfile } = req.body as {
      activeTopicId?: string;
      topicProgress?: Record<string, TopicProgress>;
      levelHistory?: BandLevelRecord[];
      learnerProfile?: Partial<LearnerProfile>;
    };

    const db = ensureDatabase();
    const emailFromBody = learnerProfile?.email?.trim().toLowerCase();
    if (
      (db.deletedLearners || []).some(
        (d) => d.id === id || (emailFromBody && d.email.toLowerCase() === emailFromBody)
      )
    ) {
      res.status(410).json({ error: 'Tài khoản đã bị giáo viên xóa vĩnh viễn.', deleted: true });
      return;
    }

    let idx = db.learners.findIndex(
      (l) => l.id === id || (emailFromBody && l.email.toLowerCase() === emailFromBody)
    );

    if (idx < 0 && learnerProfile?.email) {
      // Rehydrate learner profile after ephemeral serverless cold start
      const nowIso = new Date().toISOString();
      const firstTopic = BUILTIN_TOPICS[0];
      const restoredLearner: LearnerProfile = {
        id,
        fullName: learnerProfile.fullName || emailFromBody || 'Học viên',
        email: emailFromBody || '',
        dob: learnerProfile.dob || '',
        currentBand: Number(learnerProfile.currentBand) || 5.5,
        targetBand: Number(learnerProfile.targetBand) || 6.5,
        isDemo: false,
        accessStatus: learnerProfile.accessStatus || 'pending',
        expiresAt: learnerProfile.expiresAt || '',
        grantedMonths: Number(learnerProfile.grantedMonths) || 0,
        accessUpdatedAt: learnerProfile.accessUpdatedAt,
        createdAt: learnerProfile.createdAt || nowIso,
        lastActiveAt: nowIso,
        activeTopicId:
          (typeof activeTopicId === 'string' && activeTopicId.trim()) ||
          learnerProfile.activeTopicId ||
          firstTopic.id,
        topicProgress: topicProgress || learnerProfile.topicProgress || {},
        ...(Array.isArray(levelHistory || learnerProfile.levelHistory)
          ? { levelHistory: levelHistory || learnerProfile.levelHistory }
          : {}),
      };
      db.learners.push(restoredLearner);
      idx = db.learners.length - 1;
    }

    if (idx < 0) {
      res.status(404).json({ error: 'Không tìm thấy học viên để đồng bộ.' });
      return;
    }

    const existing = db.learners[idx];
    const nowIso = new Date().toISOString();
    const incomingProfile: LearnerProfile = {
      ...existing,
      activeTopicId:
        typeof activeTopicId === 'string' && activeTopicId.trim()
          ? activeTopicId.trim()
          : existing.activeTopicId,
      topicProgress:
        topicProgress && typeof topicProgress === 'object'
          ? topicProgress
          : existing.topicProgress,
      ...(Array.isArray(levelHistory) ? { levelHistory } : {}),
      lastActiveAt: nowIso,
    };

    const mergedProgress: Record<string, TopicProgress> = {
      ...(existing.topicProgress || {}),
    };
    Object.entries(incomingProfile.topicProgress || {}).forEach(([tId, prog]) => {
      const merged = mergeTopicProgress(
        mergedProgress[tId],
        prog,
        existing.lastActiveAt,
        nowIso
      );
      if (merged) {
        mergedProgress[tId] = merged;
      }
    });

    const incomingHasMoreLevels =
      Array.isArray(levelHistory) && levelHistory.length > (existing.levelHistory?.length || 0);
    existing.activeTopicId = incomingProfile.activeTopicId;
    existing.topicProgress = mergedProgress;
    if (Array.isArray(levelHistory) && levelHistory.length >= (existing.levelHistory?.length || 0)) {
      existing.levelHistory = levelHistory;
      if (
        incomingHasMoreLevels &&
        typeof learnerProfile?.currentBand === 'number' &&
        typeof learnerProfile?.targetBand === 'number'
      ) {
        existing.currentBand = normalizeIeltsBand(learnerProfile.currentBand);
        existing.targetBand = normalizeIeltsBand(learnerProfile.targetBand);
      }
    }
    existing.lastActiveAt = nowIso;
    db.learners[idx] = existing;
    saveDatabase(db);
    res.json({ syncedAt: existing.lastActiveAt, learner: existing });
  });

  // Learner access status polling endpoint (checks server DB + Apps Script check_access)
  app.get('/api/learners/:id/access-status', asyncHandler(async (req, res) => {
    const { id } = req.params;
    const emailQuery = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    const db = ensureDatabase();

    const isDeletedLocal = (db.deletedLearners || []).some(
      (d) => d.id === id || (emailQuery && d.email.toLowerCase() === emailQuery)
    );
    if (isDeletedLocal) {
      res.json({ deleted: true, found: false });
      return;
    }

    const learner = db.learners.find(
      (l) => l.id === id || (emailQuery && l.email.toLowerCase() === emailQuery)
    );

    // Also query Apps Script check_access if configured so teacher updates on another origin propagate immediately
    const webhookUrl = getAppsScriptWebhookUrl();
    if (webhookUrl && (emailQuery || learner?.email)) {
      try {
        const targetEmail = emailQuery || learner?.email || '';
        const sep = webhookUrl.includes('?') ? '&' : '?';
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const sheetRes = await fetch(
          `${webhookUrl}${sep}action=check_access&learnerId=${encodeURIComponent(id)}&email=${encodeURIComponent(targetEmail)}&t=${Date.now()}`,
          { redirect: 'follow', headers: { Accept: 'application/json' }, signal: controller.signal }
        );
        clearTimeout(timer);
        const sheetData = (await sheetRes.json()) as {
          deleted?: boolean;
          explicitDeleted?: boolean;
          found?: boolean;
          accessStatus?: string;
          status?: string;
          expiresAt?: string;
          grantedMonths?: number;
        };
        const confirmedDeletedFromSheet = Boolean(sheetData.explicitDeleted);

        if (confirmedDeletedFromSheet) {
          if (learner) {
            db.deletedLearners = [
              ...(db.deletedLearners || []),
              { id, email: targetEmail, deletedAt: new Date().toISOString() },
            ].slice(-200);
            db.learners = db.learners.filter(
              (l) => l.id !== id && (!targetEmail || l.email.toLowerCase() !== targetEmail.toLowerCase())
            );
            saveDatabase(db);
          }
          res.json({ deleted: true, found: false });
          return;
        }
        const rawSheetAccess = String(sheetData.accessStatus ?? sheetData.status ?? '')
          .trim()
          .toLowerCase();
        const validStatuses: LearnerAccessStatus[] = ['active', 'pending', 'expired', 'locked'];
        const normalizedSheetStatus: LearnerAccessStatus =
          !rawSheetAccess || rawSheetAccess === 'approved'
            ? 'active'
            : validStatuses.includes(rawSheetAccess as LearnerAccessStatus)
              ? (rawSheetAccess as LearnerAccessStatus)
              : 'active';

        if (sheetData.found && learner && !learner.isDemo) {
          const sheetMonths = Math.max(0, Number(sheetData.grantedMonths) || 0);
          const localMonths = learner.grantedMonths || 0;
          const accessUpdatedMs = learner.accessUpdatedAt
            ? new Date(learner.accessUpdatedAt).getTime()
            : 0;
          const recentlyUpdatedLocally =
            Number.isFinite(accessUpdatedMs) && Date.now() - accessUpdatedMs < 15000;

          if (!recentlyUpdatedLocally) {
            let changed = false;
            if (learner.accessStatus !== normalizedSheetStatus) {
              learner.accessStatus = normalizedSheetStatus;
              changed = true;
            }
            if (sheetData.expiresAt !== undefined && (sheetData.expiresAt || '') !== (learner.expiresAt || '')) {
              learner.expiresAt = sheetData.expiresAt || '';
              changed = true;
            }
            if (sheetMonths !== localMonths) {
              learner.grantedMonths = sheetMonths;
              changed = true;
            }
            if (changed) {
              saveDatabase(db);
            }
          }
        } else if (sheetData.found && !learner) {
          const effStatus = computeEffectiveAccessStatus({
            isDemo: false,
            accessStatus: normalizedSheetStatus,
            expiresAt: sheetData.expiresAt || '',
          });
          res.json({
            deleted: false,
            found: true,
            accessStatus: effStatus,
            expiresAt: sheetData.expiresAt || '',
            grantedMonths: Number(sheetData.grantedMonths) || 0,
          });
          return;
        }
      } catch {
        // Ignore transient sheet network error and return local DB status below
      }
    }

    if (!learner) {
      res.json({ deleted: false, found: false });
      return;
    }

    const eff = computeEffectiveAccessStatus(learner);
    if (eff === 'expired' && learner.accessStatus !== 'expired' && !learner.isDemo) {
      learner.accessStatus = 'expired';
      saveDatabase(db);
    }

    res.json({
      deleted: false,
      found: true,
      accessStatus: eff,
      expiresAt: learner.expiresAt || '',
      grantedMonths: learner.grantedMonths || 0,
    });
  }));

  // Stage 08 Band Promotion / Continue Practice
  app.put('/api/learners/:id/band', (req, res) => {
    const { id } = req.params;
    const { decision, newTargetBand, scorePercent } = req.body as {
      decision?: 'stay' | 'level_up';
      newTargetBand?: number;
      scorePercent?: number;
    };

    const db = ensureDatabase();
    const learner = db.learners.find((l) => l.id === id);
    if (!learner) {
      res.status(404).json({ error: 'Không tìm thấy hồ sơ học viên.' });
      return;
    }

    const activeProg = learner.topicProgress[learner.activeTopicId];
    if (decision === 'stay') {
      if (activeProg) {
        activeProg.stage08Review = {
          completedAt: new Date().toISOString(),
          lastScorePercent: Number(scorePercent) || activeProg.stage08Review?.lastScorePercent || 100,
          passed90: true,
          attempts: (activeProg.stage08Review?.attempts || 0) + 1,
          decision: 'stay',
        };
      }
      learner.lastActiveAt = new Date().toISOString();
      saveDatabase(db);
      res.json({ learner });
      return;
    }

    if (decision === 'level_up') {
      const requiredTopics = getRequiredTopicsForLevel(BUILTIN_TOPICS, learner.targetBand);
      const mastery = evaluateAllTopicsBandMastery(learner, requiredTopics);
      if (!mastery.allTypesMetBand) {
        const pendingDetails = mastery.items
          .filter((item) => !item.metTargetBand)
          .map(
            (item) =>
              `${item.questionTypeVi} (${item.missingRequirementsVi[0] || 'chưa đạt yêu cầu'})`
          )
          .join('; ');
        res.status(400).json({
          error: `Chưa thể chuyển level: Phải làm đủ ${mastery.totalCount}/${mastery.totalCount} dạng bài và đạt tối thiểu Band ${mastery.targetBand.toFixed(1)} (hiện đạt ${mastery.completedCount}/${mastery.totalCount}). Còn thiếu: ${pendingDetails}.`,
        });
        return;
      }

      const passedStage08 = Boolean(activeProg?.stage08Review?.passed90) || Number(scorePercent) > 90;
      if (!passedStage08) {
        res.status(400).json({
          error: 'Cần đạt trên 90% ở bài kiểm tra tổng hợp Giai đoạn 08 trước khi mở khóa nâng Band.',
        });
        return;
      }

      const achievedBand = Math.min(8.5, normalizeIeltsBand(learner.targetBand));
      const maxAllowed = getMaxAllowedTargetBand(achievedBand);
      const requestedTarget = normalizeIeltsBand(Number(newTargetBand) || Math.min(9.0, achievedBand + 0.5));

      if (requestedTarget <= achievedBand || requestedTarget > maxAllowed) {
        res.status(400).json({
          error: `Sau khi đạt Band ${achievedBand.toFixed(1)}, bạn chỉ được nâng mục tiêu lên trong khoảng ${(achievedBand + 0.5).toFixed(1)} – ${maxAllowed.toFixed(1)}.`,
        });
        return;
      }

      const prevTierKey = getBandTierProfile(achievedBand).tierKey;
      const nextTierKey = getBandTierProfile(requestedTarget).tierKey;
      const nextLevelTopics = getRequiredTopicsForLevel(BUILTIN_TOPICS, requestedTarget);

      const levelRecord: BandLevelRecord = {
        fromBand: normalizeIeltsBand(learner.currentBand),
        toBand: achievedBand,
        tierKey: prevTierKey,
        completedAt: new Date().toISOString(),
        stage08ScorePercent:
          Number(scorePercent) || activeProg?.stage08Review?.lastScorePercent || 94,
        completedTopics: mastery.items.map((item) => ({
          topicId: item.topicId,
          questionTypeVi: item.questionTypeVi,
          titleVi: item.titleVi,
          examSourceVi: item.examSourceVi,
          achievedBand: item.achievedBand ?? achievedBand,
        })),
      };
      learner.levelHistory = [...(learner.levelHistory || []), levelRecord];

      if (activeProg) {
        activeProg.stage08Review = {
          completedAt: new Date().toISOString(),
          lastScorePercent:
            Number(scorePercent) || activeProg.stage08Review?.lastScorePercent || 94,
          passed90: true,
          attempts: Math.max(1, activeProg.stage08Review?.attempts || 1),
          decision: 'level_up',
          promotedToBand: requestedTarget,
        };
      }

      learner.currentBand = achievedBand;
      learner.targetBand = requestedTarget;

      const promotionNowIso = new Date().toISOString();
      if (prevTierKey === nextTierKey) {
        // Same Band tier (e.g. 8.0 -> 8.5): reset this tier's 5 topics so learner practices to higher target
        nextLevelTopics.forEach((tTopic) => {
          learner.topicProgress[tTopic.id] = createInitialTopicProgress(
            tTopic.id,
            tTopic.approaches[0]?.id || '',
            promotionNowIso
          );
        });
      } else {
        // Advanced to a higher Band tier with 5 fresh topics: preserve completed history & initialize new tier
        nextLevelTopics.forEach((tTopic) => {
          if (!learner.topicProgress[tTopic.id]) {
            learner.topicProgress[tTopic.id] = createInitialTopicProgress(
              tTopic.id,
              tTopic.approaches[0]?.id || ''
            );
          }
        });
      }

      if (nextLevelTopics[0]) {
        learner.activeTopicId = nextLevelTopics[0].id;
      }

      learner.lastActiveAt = new Date().toISOString();
      saveDatabase(db);
      res.json({ learner });
      return;
    }

    res.status(400).json({ error: 'Lựa chọn lộ trình Band không hợp lệ.' });
  });

  // Owner authentication
  app.post('/api/admin/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Thiếu email hoặc mật khẩu định danh.' });
      return;
    }
    if (!verifyOwnerCredentials(email, password)) {
      res.status(401).json({ error: 'Email hoặc mật khẩu định danh Chính chủ không chính xác.' });
      return;
    }
    const token = createOwnerToken();
    res.json({
      token,
      owner: {
        fullName: OWNER_NAME,
        email: 'Thompsonleee2@gmail.com',
        role: 'owner',
      },
    });
  });

  // Owner authentication via verified Firebase Google ID token
  app.post('/api/admin/firebase-login', asyncHandler(async (req, res) => {
    const { idToken } = req.body as { idToken?: string };
    const result = await verifyFirebaseOwnerIdToken(typeof idToken === 'string' ? idToken : '');
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    const token = createOwnerToken();
    res.json({
      token,
      owner: {
        fullName: OWNER_NAME,
        email: 'Thompsonleee2@gmail.com',
        role: 'owner',
      },
    });
  }));

  app.post('/api/admin/logout', (req, res) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  // Push lightweight progress summary to Apps Script when server webhook env var is set
  app.post('/api/learners/sheet-sync', asyncHandler(async (req, res) => {
    const body = req.body as Record<string, unknown>;
    let forwarded = false;
    if (body && typeof body.email === 'string' && typeof body.fullName === 'string') {
      forwarded = await forwardLeadToAppsScript({
        action:
          body.action === 'register' || body.action === 'login' ? body.action : 'progress',
        fullName: body.fullName,
        email: body.email,
        dob: String(body.dob || ''),
        currentBand: Number(body.currentBand) || 5.5,
        targetBand: Number(body.targetBand) || 6.5,
        learnerId: String(body.learnerId || ''),
        timestamp: typeof body.timestamp === 'string' ? body.timestamp : undefined,
        activeTopicId: typeof body.activeTopicId === 'string' ? body.activeTopicId : undefined,
        activeTopicTitle:
          typeof body.activeTopicTitle === 'string' ? body.activeTopicTitle : undefined,
        unlockedStage: typeof body.unlockedStage === 'string' ? body.unlockedStage : undefined,
        quizPassed100: Boolean(body.quizPassed100),
        completedEvalCount: Number(body.completedEvalCount) || 0,
        latestOverallBand:
          typeof body.latestOverallBand === 'number' ? body.latestOverallBand : null,
        stageSummary: typeof body.stageSummary === 'string' ? body.stageSummary : '',
        accessStatus:
          body.accessStatus === 'active' ||
          body.accessStatus === 'pending' ||
          body.accessStatus === 'expired' ||
          body.accessStatus === 'locked'
            ? body.accessStatus
            : undefined,
        expiresAt: typeof body.expiresAt === 'string' ? body.expiresAt : undefined,
        grantedMonths: typeof body.grantedMonths === 'number' ? body.grantedMonths : undefined,
      });
    }
    res.json({ ok: true, forwarded });
  }));

  app.get('/api/admin/learners', requireOwner, (_req, res) => {
    const db = ensureDatabase();
    let mutated = false;
    const nowMs = Date.now();
    db.learners.forEach((l) => {
      if (!l.isDemo && l.accessStatus === 'active' && l.expiresAt) {
        const expMs = new Date(l.expiresAt).getTime();
        if (!Number.isNaN(expMs) && expMs <= nowMs) {
          l.accessStatus = 'expired';
          mutated = true;
        }
      }
    });
    if (mutated) saveDatabase(db);
    const learners = [...db.learners].sort(
      (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
    );
    res.json({
      learners,
      deletedLearners: db.deletedLearners || [],
      customTopics: db.customTopics,
    });
  });

  app.get('/api/admin/sheet-learners', requireOwner, asyncHandler(async (_req, res) => {
    const webhookUrl = getAppsScriptWebhookUrl();
    if (!webhookUrl) {
      res.json({ configured: false, needsScriptUpdate: false, fetchFailed: false, learners: [] });
      return;
    }
    try {
      const sep = webhookUrl.includes('?') ? '&' : '?';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(`${webhookUrl}${sep}action=list&t=${Date.now()}`, {
        redirect: 'follow',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      const text = await response.text();
      const parsed = JSON.parse(text) as {
        learners?: unknown[];
        deletedEmails?: string[];
        deletedIds?: string[];
      };
      if (Array.isArray(parsed.learners)) {
        res.json({
          configured: true,
          needsScriptUpdate: false,
          fetchFailed: false,
          learners: parsed.learners,
          deletedEmails: Array.isArray(parsed.deletedEmails) ? parsed.deletedEmails : [],
          deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
        });
      } else {
        res.json({
          configured: true,
          needsScriptUpdate: true,
          fetchFailed: false,
          learners: [],
        });
      }
    } catch {
      res.json({ configured: true, needsScriptUpdate: false, fetchFailed: true, learners: [] });
    }
  }));

  app.post('/api/admin/learners/:id/access', requireOwner, asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { action, months, expiresAt, grantedMonths, learnerSnapshot } = req.body as {
      action?: AdminAccessAction;
      months?: number;
      expiresAt?: string;
      grantedMonths?: number;
      learnerSnapshot?: Partial<LearnerProfile>;
    };
    if (
      action !== 'grant_months' &&
      action !== 'reduce_months' &&
      action !== 'set_expiry' &&
      action !== 'approve' &&
      action !== 'lock' &&
      action !== 'unlock'
    ) {
      res.status(400).json({ error: 'Thao tác phân quyền không hợp lệ.' });
      return;
    }

    const db = ensureDatabase();
    let learner = db.learners.find(
      (l) =>
        l.id === id ||
        (learnerSnapshot?.email &&
          l.email.toLowerCase() === learnerSnapshot.email.trim().toLowerCase())
    );

    if (!learner && (learnerSnapshot?.email || learnerSnapshot?.fullName)) {
      const firstTopic = BUILTIN_TOPICS[0];
      learner = {
        id,
        ...(learnerSnapshot.ownerUid ? { ownerUid: learnerSnapshot.ownerUid } : {}),
        fullName: learnerSnapshot.fullName || learnerSnapshot.email || 'Học viên',
        email: (learnerSnapshot.email || '').trim().toLowerCase(),
        dob: learnerSnapshot.dob || '',
        currentBand: Number(learnerSnapshot.currentBand) || 5.5,
        targetBand: Number(learnerSnapshot.targetBand) || 6.5,
        isDemo: false,
        accessStatus: learnerSnapshot.accessStatus || 'pending',
        expiresAt: learnerSnapshot.expiresAt || '',
        grantedMonths: Number(learnerSnapshot.grantedMonths) || 0,
        ...(learnerSnapshot.accessUpdatedAt ? { accessUpdatedAt: learnerSnapshot.accessUpdatedAt } : {}),
        createdAt: learnerSnapshot.createdAt || new Date().toISOString(),
        lastActiveAt: learnerSnapshot.lastActiveAt || new Date().toISOString(),
        activeTopicId: learnerSnapshot.activeTopicId || firstTopic.id,
        topicProgress: learnerSnapshot.topicProgress || {
          [firstTopic.id]: createInitialTopicProgress(
            firstTopic.id,
            firstTopic.approaches[0]?.id || ''
          ),
        },
        ...(Array.isArray(learnerSnapshot.levelHistory)
          ? { levelHistory: learnerSnapshot.levelHistory }
          : {}),
      };
      db.learners.push(learner);
    }

    if (!learner) {
      res.status(404).json({ error: 'Không tìm thấy học viên.' });
      return;
    }

    const mutatedAccess = applyAdminAccessAction(learner, action, {
      months,
      expiresAt,
      grantedMonths,
    });
    const nowIso = mutatedAccess.accessUpdatedAt;

    learner.accessStatus = mutatedAccess.accessStatus;
    learner.expiresAt = mutatedAccess.expiresAt;
    learner.grantedMonths = mutatedAccess.grantedMonths;
    learner.accessUpdatedAt = nowIso;

    if (Array.isArray(db.deletedLearners)) {
      db.deletedLearners = db.deletedLearners.filter(
        (d) => d.id !== learner!.id && d.email.toLowerCase() !== learner!.email.toLowerCase()
      );
    }

    saveDatabase(db);

    const legacyGetAction =
      action === 'grant_months' ||
      action === 'approve' ||
      action === 'lock' ||
      action === 'unlock'
        ? action
        : null;

    const [sheetGetOk, sheetPostOk] = await Promise.all([
      legacyGetAction
        ? callAppsScriptAdminGet({
            action: legacyGetAction,
            email: learner.email,
            learnerId: learner.id,
            months:
              action === 'grant_months'
                ? Math.max(1, Math.min(24, Math.floor(Number(months) || 1)))
                : undefined,
            expiresAt: learner.expiresAt,
            grantedMonths: learner.grantedMonths,
          })
        : Promise.resolve(false),
      forwardLeadToAppsScript({
        action: 'admin_access',
        fullName: learner.fullName,
        email: learner.email,
        dob: learner.dob,
        currentBand: learner.currentBand,
        targetBand: learner.targetBand,
        learnerId: learner.id,
        timestamp: nowIso,
        activeTopicId: learner.activeTopicId,
        unlockedStage: learner.topicProgress[learner.activeTopicId]?.unlockedStage || '00A',
        quizPassed100: Boolean(learner.topicProgress[learner.activeTopicId]?.stage00B?.quizPassed100),
        accessStatus: learner.accessStatus,
        expiresAt: learner.expiresAt,
        grantedMonths: learner.grantedMonths,
      }),
    ]);

    res.json({ learner, sheetSynced: Boolean(sheetGetOk || sheetPostOk) });
  }));

  app.delete('/api/admin/learners/:id', requireOwner, asyncHandler(async (req, res) => {
    const { id } = req.params;
    const emailParam = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    const db = ensureDatabase();
    const target = db.learners.find(
      (l) => l.id === id || (emailParam && l.email.toLowerCase() === emailParam)
    );
    const resolvedEmail = (target?.email || emailParam).trim().toLowerCase();

    db.learners = db.learners.filter(
      (l) => l.id !== id && (!resolvedEmail || l.email.toLowerCase() !== resolvedEmail)
    );

    const nextDeleted = db.deletedLearners || [];
    if (!nextDeleted.some((d) => d.id === id || (resolvedEmail && d.email.toLowerCase() === resolvedEmail))) {
      nextDeleted.push({
        id,
        email: resolvedEmail,
        deletedAt: new Date().toISOString(),
      });
    }
    db.deletedLearners = nextDeleted.slice(-200);
    saveDatabase(db);

    await Promise.all([
      callAppsScriptAdminGet({
        action: 'delete',
        email: resolvedEmail,
        learnerId: id,
      }),
      forwardLeadToAppsScript({
        action: 'delete_learner',
        fullName: target?.fullName || '',
        email: resolvedEmail,
        dob: target?.dob || '',
        currentBand: target?.currentBand || 5.5,
        targetBand: target?.targetBand || 6.5,
        learnerId: id,
      }),
    ]);

    res.json({ ok: true, deletedId: id, deletedEmail: resolvedEmail });
  }));

  app.post('/api/admin/learners/:id/reset-stage', requireOwner, asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { topicId, targetStage, learnerSnapshot } = req.body as {
      topicId?: string;
      targetStage?: StageId;
      learnerSnapshot?: Partial<LearnerProfile>;
    };
    const db = ensureDatabase();
    let learner = db.learners.find(
      (l) =>
        l.id === id ||
        (learnerSnapshot?.email &&
          l.email.toLowerCase() === learnerSnapshot.email.trim().toLowerCase())
    );
    if (!learner && learnerSnapshot?.email) {
      const firstTopic = BUILTIN_TOPICS[0];
      learner = {
        id,
        ...(learnerSnapshot.ownerUid ? { ownerUid: learnerSnapshot.ownerUid } : {}),
        fullName: learnerSnapshot.fullName || learnerSnapshot.email,
        email: learnerSnapshot.email.trim().toLowerCase(),
        dob: learnerSnapshot.dob || '',
        currentBand: Number(learnerSnapshot.currentBand) || 5.5,
        targetBand: Number(learnerSnapshot.targetBand) || 6.5,
        isDemo: false,
        accessStatus: learnerSnapshot.accessStatus || 'active',
        expiresAt: learnerSnapshot.expiresAt || '',
        grantedMonths: Number(learnerSnapshot.grantedMonths) || 0,
        ...(learnerSnapshot.accessUpdatedAt ? { accessUpdatedAt: learnerSnapshot.accessUpdatedAt } : {}),
        createdAt: learnerSnapshot.createdAt || new Date().toISOString(),
        lastActiveAt: learnerSnapshot.lastActiveAt || new Date().toISOString(),
        activeTopicId: learnerSnapshot.activeTopicId || firstTopic.id,
        topicProgress: learnerSnapshot.topicProgress || {},
        ...(Array.isArray(learnerSnapshot.levelHistory)
          ? { levelHistory: learnerSnapshot.levelHistory }
          : {}),
      };
      db.learners.push(learner);
    } else if (learner && learnerSnapshot) {
      learner = mergeClientProgressIntoLearner(learner, learnerSnapshot);
    }
    if (!learner) {
      res.status(404).json({ error: 'Không tìm thấy học viên.' });
      return;
    }
    const allTopics = [...BUILTIN_TOPICS, ...(db.customTopics || [])];
    const tId = topicId || learner.activeTopicId;
    let sheetSynced = false;
    if (targetStage) {
      learner = applyTeacherStageUpdate(learner, targetStage, tId, allTopics);
      const targetIdx = db.learners.findIndex((l) => l.id === learner!.id);
      if (targetIdx >= 0) {
        db.learners[targetIdx] = learner;
      }
      saveDatabase(db);
      const summary = buildSheetSummaryPayload(learner, 'progress', allTopics);
      sheetSynced = await forwardLeadToAppsScript({
        action: 'progress',
        fullName: summary.fullName,
        email: summary.email,
        dob: summary.dob,
        currentBand: summary.currentBand,
        targetBand: summary.targetBand,
        learnerId: summary.learnerId,
        timestamp: summary.timestamp,
        activeTopicId: summary.activeTopicId,
        activeTopicTitle: summary.activeTopicTitle,
        unlockedStage: summary.unlockedStage,
        quizPassed100: summary.quizPassed100,
        completedEvalCount: summary.completedEvalCount,
        latestOverallBand: summary.latestOverallBand,
        stageSummary: summary.stageSummary,
        accessStatus: summary.accessStatus,
        expiresAt: summary.expiresAt,
        grantedMonths: summary.grantedMonths,
      });
    }
    res.json({ learner, sheetSynced });
  }));

  app.post('/api/admin/topics', requireOwner, (req, res) => {
    const { topic } = req.body as { topic?: IELTSTopic };
    if (!topic || !topic.id || !topic.promptEn) {
      res.status(400).json({ error: 'Dữ liệu đề bài không hợp lệ.' });
      return;
    }
    const db = ensureDatabase();
    const idx = db.customTopics.findIndex((t) => t.id === topic.id);
    if (idx >= 0) {
      db.customTopics[idx] = { ...topic, isCustom: true };
    } else {
      db.customTopics.push({ ...topic, isCustom: true });
    }
    saveDatabase(db);
    res.json({ topic: { ...topic, isCustom: true } });
  });

  app.get('/api/ai/jobs/:jobId', (req, res) => {
    if (IS_VERCEL) {
      res.status(400).json({
        error: 'Chế độ tác vụ nền trong RAM không áp dụng trên Vercel Serverless; vui lòng gọi trực tiếp API.',
      });
      return;
    }
    const job = aiJobs.get(req.params.jobId);
    if (!job) {
      res.status(404).json({ error: 'Tác vụ chấm điểm AI đã hết hạn hoặc không tồn tại.' });
      return;
    }
    res.json({
      status: job.status,
      result: job.status === 'done' ? job.result : undefined,
      error: job.status === 'error' ? job.error : undefined,
    });
  });

  // Gemini AI: Evaluate Writing Stage 01..06
  app.post('/api/ai/evaluate-writing', async (req, res) => {
    try {
      const {
        promptEn,
        stageId,
        stageTitle,
        approachTitleVi,
        vietnameseScaffold,
        learnerText,
        targetVocabTerms,
        targetBand,
      } = req.body as {
        promptEn: string;
        stageId: WritingStageId;
        stageTitle: string;
        approachTitleVi: string;
        vietnameseScaffold: string;
        learnerText: string;
        targetVocabTerms: string[];
        targetBand: number;
      };

      const cleanText = typeof learnerText === 'string' ? learnerText.trim() : '';
      if (!cleanText || cleanText.split(/\s+/).length < 15) {
        res.status(400).json({
          error: 'Bài viết quá ngắn (tối thiểu 15 từ) để giám khảo IELTS có thể chấm điểm chính xác.',
        });
        return;
      }

      const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
      const runTask = async () => {
        const ai = getGeminiClient();
        const normalizedTargetBand = normalizeIeltsBand(targetBand || 7.0);
      const tierProfile = getBandTierProfile(normalizedTargetBand);
      const minCriterionPass = getMinCriterionScoreForTarget(normalizedTargetBand);

      const stageExpectation =
        stageId === '05'
          ? 'This is Stage 05 (Full Essay Translation). Expect a complete 4-paragraph IELTS Task 2 essay (~240-320 words) faithfully expressing the Vietnamese PEEL + A->B->C outline.'
          : stageId === '06'
            ? 'This is Stage 06 (Independent Writing). Expect a complete, original, well-developed IELTS Task 2 essay (250+ words) applying PEEL + A->B->C causal logic independently without Vietnamese scaffolding.'
            : `This is Stage ${stageId} (${stageTitle}). Evaluate how accurately, academically, and cohesively the learner translated/developed this specific paragraph from the Vietnamese PEEL + A->B->C scaffold.`;

      const passRulePrompt =
        normalizedTargetBand >= 6.0
          ? `1. Because the learner's target level is Band ${normalizedTargetBand.toFixed(1)} (>= 6.0), the learner ONLY passes this stage if ALL FOUR criteria (TR, CC, LR, GRA) reach at least 6.0 (Overall Band >= 6.0).`
          : `1. Because the learner's chosen Target Band is ${normalizedTargetBand.toFixed(1)} (below 6.0), the learner PASSES this stage as soon as their Overall Band reaches at least ${normalizedTargetBand.toFixed(1)}. Do NOT require 6.0+ to pass.`;

      const systemInstruction = `You are a veteran IELTS Writing Task 2 Examiner and PEEL + Logical Thinking (A -> B -> C causal chain) Coach working in Lê Quốc Thái's Guided Studio.
Evaluate the learner's English writing strictly against official IELTS Writing Task 2 band descriptors (TR, CC, LR, GRA) strictly on the official 0.5-band IELTS scale (4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0 — NEVER return 6.9, 7.1, etc.).
CRITICAL GRADING RULES:
${passRulePrompt}
2. Calibrate Lexical Resource & Grammatical Range feedback to the learner's Target Band ${normalizedTargetBand.toFixed(1)} (${tierProfile.titleVi}):
   - Expected Lexis: ${tierProfile.lexicalNoteVi}
   - Expected Grammar: ${tierProfile.grammarNoteVi}
3. Be fair, realistic, and encouraging, never rubber-stamping weak work:
   - If there is Vietnamese text left untranslated, severe grammar breakdowns, off-topic claims, or missing PEEL A->B->C causal logic (jumping from A straight to C without explaining mechanism B), score the affected criterion below ${minCriterionPass.toFixed(1)}.
   - For Stage 05 or 06, if total length is far under 220 words, TR and CC must be below ${minCriterionPass.toFixed(1)}.
   - If the paragraph/essay is written in clear, natural academic English, follows the PEEL + A->B->C causal steps, uses target collocations appropriately, and has only minor slips, award 4.5 to 8.5 appropriately calibrated to Target Band ${normalizedTargetBand.toFixed(1)}.
4. Provide all coaching explanations, summary, error analyses, and improvement principles in natural, clear Vietnamese (keeping English examples/quotes in English).
5. Extract 1 to 5 concrete errors or upgrade opportunities into the "errors" array with exact quotes from the learner's text, errorGroup ('TR' | 'CC' | 'LR' | 'GRA' | 'Logic A→B→C'), "correctedBand75" written SPECIFICALLY at Target Band ${normalizedTargetBand.toFixed(1)} level (natural, accurate vocabulary and grammar achievable at Band ${normalizedTargetBand.toFixed(1)} — do NOT force Band 7.5+/C2 jargon when Target Band is ${normalizedTargetBand.toFixed(1)}), and memorable improvement principles.
6. Write "modelUpgradeEn" as a complete model version calibrated specifically to Target Band ${normalizedTargetBand.toFixed(1)} (${tierProfile.titleVi}) so the learner sees realistic sentences matching their chosen target band.`;

      const userPrompt = `IELTS Task 2 Prompt: "${promptEn}"
Selected Approach: ${approachTitleVi}
Stage: ${stageId} — ${stageTitle}
${stageExpectation}
Learner Target Band: ${normalizedTargetBand.toFixed(1)} (${tierProfile.titleVi})
Target Collocations / Vocabulary (${tierProfile.vocabCount} items) to leverage: ${(Array.isArray(targetVocabTerms) ? targetVocabTerms : []).join(', ')}

Vietnamese Outline / Scaffold:
${vietnameseScaffold}

Learner's Submitted English Text (${wordCount} words):
"""
${cleanText}
"""`;

      const response = await generateContentWithFallback(ai, {
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scores: {
                type: Type.OBJECT,
                properties: {
                  tr: { type: Type.NUMBER },
                  cc: { type: Type.NUMBER },
                  lr: { type: Type.NUMBER },
                  gra: { type: Type.NUMBER },
                  overallBand: { type: Type.NUMBER },
                },
                required: ['tr', 'cc', 'lr', 'gra', 'overallBand'],
              },
              peelLogicScore: {
                type: Type.OBJECT,
                properties: {
                  pointClear: { type: Type.BOOLEAN },
                  abcChainScore: { type: Type.NUMBER },
                  exampleRelevant: { type: Type.BOOLEAN },
                  linkStrong: { type: Type.BOOLEAN },
                  logicCommentVi: { type: Type.STRING },
                },
                required: ['pointClear', 'abcChainScore', 'exampleRelevant', 'linkStrong', 'logicCommentVi'],
              },
              summaryVi: { type: Type.STRING },
              criteriaFeedback: {
                type: Type.OBJECT,
                properties: {
                  trVi: { type: Type.STRING },
                  ccVi: { type: Type.STRING },
                  lrVi: { type: Type.STRING },
                  graVi: { type: Type.STRING },
                },
                required: ['trVi', 'ccVi', 'lrVi', 'graVi'],
              },
              errors: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    errorGroup: { type: Type.STRING },
                    wrongQuote: { type: Type.STRING },
                    explanationVi: { type: Type.STRING },
                    correctedBand75: { type: Type.STRING },
                    improvementPrincipleVi: { type: Type.STRING },
                  },
                  required: [
                    'errorGroup',
                    'wrongQuote',
                    'explanationVi',
                    'correctedBand75',
                    'improvementPrincipleVi',
                  ],
                },
              },
              modelUpgradeEn: { type: Type.STRING },
            },
            required: [
              'scores',
              'peelLogicScore',
              'summaryVi',
              'criteriaFeedback',
              'errors',
              'modelUpgradeEn',
            ],
          },
        },
      });

      const parsed = parseGeminiJson<
        Partial<Omit<StageEvaluation, 'stageId' | 'submittedAt' | 'learnerText' | 'wordCount' | 'passed'>>
      >(response.text);

      const rawScores = parsed.scores || { tr: 5.5, cc: 5.5, lr: 5.5, gra: 5.5 };
      const tr = roundToHalfBand(Number(rawScores.tr) || 5.5);
      const cc = roundToHalfBand(Number(rawScores.cc) || 5.5);
      const lr = roundToHalfBand(Number(rawScores.lr) || 5.5);
      const gra = roundToHalfBand(Number(rawScores.gra) || 5.5);
      const overallBand = roundToHalfBand((tr + cc + lr + gra) / 4);
      const passed = doesScoresMeetTargetPass({ tr, cc, lr, gra, overallBand }, normalizedTargetBand);

      const normalizedErrors = (Array.isArray(parsed.errors) ? parsed.errors : []).map((err) => {
        const allowed = ['TR', 'CC', 'LR', 'GRA', 'Logic A→B→C'];
        const group = allowed.includes(err.errorGroup)
          ? (err.errorGroup as StageEvaluation['errors'][number]['errorGroup'])
          : 'LR';
        return {
          ...err,
          errorGroup: group,
        };
      });

        const evaluation: StageEvaluation = {
          stageId,
          submittedAt: new Date().toISOString(),
          learnerText: cleanText,
          wordCount,
          scores: { tr, cc, lr, gra, overallBand },
          passed,
          peelLogicScore: parsed.peelLogicScore || {
            pointClear: true,
            abcChainScore: 70,
            exampleRelevant: true,
            linkStrong: true,
            logicCommentVi: 'Đã ghi nhận cấu trúc lập luận PEEL.',
          },
          summaryVi: parsed.summaryVi || 'Đã hoàn tất chấm điểm bài viết.',
          criteriaFeedback: parsed.criteriaFeedback || {
            trVi: 'Đã đánh giá mức độ trả lời đề bài.',
            ccVi: 'Đã đánh giá tính mạch lạc và liên kết.',
            lrVi: 'Đã đánh giá vốn từ vựng học thuật.',
            graVi: 'Đã đánh giá độ chính xác và đa dạng ngữ pháp.',
          },
          errors: normalizedErrors,
          modelUpgradeEn: parsed.modelUpgradeEn || cleanText,
        };

        return { evaluation };
      };

      if (!IS_VERCEL && (req.query.async === '1' || req.headers['x-async-job'] === '1')) {
        const jobId = createAsyncAiJob(runTask);
        res.status(202).json({ jobId });
        return;
      }

      res.json(await runTask());
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Lỗi khi chấm bài bằng Gemini AI.';
      console.error('[AI Evaluate Error]', error);
      res.status(500).json({ error: msg });
    }
  });

  // Gemini AI: Generate Stage 07 Comprehensive Diagnostic Report (2 Comparative Tables)
  app.post('/api/ai/generate-report', async (req, res) => {
    try {
      const { learnerName, targetBand, topicTitleVi, promptEn, evaluations } = req.body as {
        learnerName: string;
        targetBand: number;
        topicTitleVi: string;
        promptEn: string;
        evaluations: StageEvaluation[];
      };

      if (!Array.isArray(evaluations) || evaluations.length === 0) {
        res.status(400).json({ error: 'Cần ít nhất 1 bài nộp đã chấm điểm để tổng hợp báo cáo Giai đoạn 07.' });
        return;
      }

      const runTask = async () => {
        const ai = getGeminiClient();

        const condensedHistory = evaluations.map((ev) => ({
          stageId: ev.stageId,
          scores: ev.scores,
          learnerText: ev.learnerText,
          errors: ev.errors,
        }));

        const normalizedReportBand = normalizeIeltsBand(Number(targetBand) || 6.5);
        const reportTier = getBandTierProfile(normalizedReportBand);

        const response = await generateContentWithFallback(ai, {
          contents: `Learner: ${learnerName} (Target Band ${normalizedReportBand.toFixed(1)} — ${reportTier.titleVi})
Topic: ${topicTitleVi} (${promptEn})
Submissions across stages 01-06:
${JSON.stringify(condensedHistory, null, 2)}`,
          config: {
            systemInstruction: `You are an IELTS Writing Task 2 Senior Examiner synthesizing Stage 07 Diagnostic Report in Vietnamese (with English sentence quotes and English rewrites calibrated specifically to Target Band ${normalizedReportBand.toFixed(1)}).
Produce:
1. overallSummaryVi: holistic review of the learner's progression from Stage 01 to Stage 06.
2. strengthsVi: 3 concrete strengths observed.
3. nextPrioritiesVi: 3 focused priorities to reach or exceed Target Band ${normalizedReportBand.toFixed(1)}.
4. table1Errors (Bảng 1 — Nhóm lỗi & Trích dẫn câu sai): 5 to 8 rows extracting real error patterns across TR, CC, LR, GRA, Logic A→B→C directly quoting from the learner's submissions.
5. table2Upgrades (Bảng 2 — Câu sửa chuẩn Band ${normalizedReportBand.toFixed(1)} & Nguyên tắc cải thiện): corresponding 5 to 8 rows pairing each original sentence with a corrected English version calibrated specifically to Target Band ${normalizedReportBand.toFixed(1)} (matching ${reportTier.lexicalNoteVi} and ${reportTier.grammarNoteVi}) and a clear Vietnamese takeaway rule.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overallSummaryVi: { type: Type.STRING },
                strengthsVi: { type: Type.ARRAY, items: { type: Type.STRING } },
                nextPrioritiesVi: { type: Type.ARRAY, items: { type: Type.STRING } },
                table1Errors: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stt: { type: Type.INTEGER },
                      stageLabel: { type: Type.STRING },
                      errorCategory: { type: Type.STRING },
                      studentQuote: { type: Type.STRING },
                      rootCauseVi: { type: Type.STRING },
                    },
                    required: ['stt', 'stageLabel', 'errorCategory', 'studentQuote', 'rootCauseVi'],
                  },
                },
                table2Upgrades: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stt: { type: Type.INTEGER },
                      originalSentence: { type: Type.STRING },
                      band75Sentence: { type: Type.STRING },
                      improvementPrincipleVi: { type: Type.STRING },
                    },
                    required: ['stt', 'originalSentence', 'band75Sentence', 'improvementPrincipleVi'],
                  },
                },
              },
              required: [
                'overallSummaryVi',
                'strengthsVi',
                'nextPrioritiesVi',
                'table1Errors',
                'table2Upgrades',
              ],
            },
          },
        });

        const parsed = parseGeminiJson<Record<string, unknown>>(response.text);
        return {
          report: {
            generatedAt: new Date().toISOString(),
            ...parsed,
          },
        };
      };

      if (!IS_VERCEL && (req.query.async === '1' || req.headers['x-async-job'] === '1')) {
        const jobId = createAsyncAiJob(runTask);
        res.status(202).json({ jobId });
        return;
      }

      res.json(await runTask());
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Lỗi khi tổng hợp báo cáo Giai đoạn 07.';
      console.error('[AI Report Error]', error);
      res.status(500).json({ error: msg });
    }
  });

  // Gemini AI: Check Stage 08 Random Idea Translation
  app.post('/api/ai/check-idea-translation', async (req, res) => {
    try {
      const { promptEn, vietnameseIdea, learnerTranslationEn, targetVocabTerms, targetBand } =
        req.body as {
          promptEn?: string;
          vietnameseIdea?: string;
          learnerTranslationEn?: string;
          targetVocabTerms?: string[];
          targetBand?: number;
        };

      const cleanInput = typeof learnerTranslationEn === 'string' ? learnerTranslationEn.trim() : '';
      if (!vietnameseIdea || cleanInput.split(/\s+/).filter(Boolean).length < 6) {
        res.status(400).json({
          error: 'Vui lòng nhập bản dịch tiếng Anh đầy đủ (tối thiểu 6 từ) cho ý tưởng này.',
        });
        return;
      }

      const runTask = async () => {
        const ai = getGeminiClient();
        const normalizedTarget = normalizeIeltsBand(Number(targetBand) || 7.0);
        const tierProfile = getBandTierProfile(normalizedTarget);

        const response = await generateContentWithFallback(ai, {
          contents: `Topic Prompt: "${promptEn || ''}"
Target Band: ${normalizedTarget.toFixed(1)} (${tierProfile.titleVi})
Recommended Vocab Pool: ${(targetVocabTerms || []).slice(0, 15).join(', ')}
Vietnamese PEEL Idea to translate:
"${vietnameseIdea}"

Learner's English Translation:
"${cleanInput}"`,
          config: {
            systemInstruction: `You are an IELTS Writing Task 2 Examiner grading a focused Vietnamese-to-English idea translation in Stage 08 Mastery Review.
Score accuracy of meaning, academic lexical choice for Band ${normalizedTarget.toFixed(1)}, and grammatical control on a percentage scale 0-100.
- Award >= 85 if the meaning is faithfully conveyed in clear, natural academic English appropriate for Band ${normalizedTarget.toFixed(1)} with at most minor slips.
- Award 60-84 if understandable but overly informal, missing key causal links, or containing noticeable grammar/collocation errors.
- Award < 60 if untranslated Vietnamese remains, meaning is distorted, or grammar breaks down.
Return concise Vietnamese feedback and one model Band ${normalizedTarget.toFixed(1)} English sentence matching this target band.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                scorePercent: { type: Type.NUMBER },
                passed: { type: Type.BOOLEAN },
                feedbackVi: { type: Type.STRING },
                modelAnswerEn: { type: Type.STRING },
              },
              required: ['scorePercent', 'passed', 'feedbackVi', 'modelAnswerEn'],
            },
          },
        });

        const parsed = parseGeminiJson<{
          scorePercent: number;
          passed: boolean;
          feedbackVi: string;
          modelAnswerEn: string;
        }>(response.text);
        const clampedScore = Math.max(0, Math.min(100, Math.round(parsed.scorePercent || 0)));

        return {
          result: {
            scorePercent: clampedScore,
            passed: clampedScore >= 80,
            feedbackVi: parsed.feedbackVi,
            modelAnswerEn: parsed.modelAnswerEn,
          },
        };
      };

      if (!IS_VERCEL && (req.query.async === '1' || req.headers['x-async-job'] === '1')) {
        const jobId = createAsyncAiJob(runTask);
        res.status(202).json({ jobId });
        return;
      }

      res.json(await runTask());
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Lỗi khi chấm câu dịch ý tưởng.';
      console.error('[AI Check Idea Translation Error]', error);
      res.status(500).json({ error: msg });
    }
  });

  // Gemini AI: Generate a Custom Topic Pack (Owner or Learner can add any IELTS Task 2 prompt)
  app.post('/api/ai/generate-topic', async (req, res) => {
    try {
      const { promptEn, targetBand } = req.body as { promptEn?: string; targetBand?: number };
      if (!promptEn || promptEn.trim().length < 20) {
        res.status(400).json({ error: 'Vui lòng nhập đề bài IELTS Writing Task 2 đầy đủ bằng tiếng Anh.' });
        return;
      }

      const runTask = async () => {
        const normalizedBand = normalizeIeltsBand(Number(targetBand) || 7.5);
        const tierProfile = getBandTierProfile(normalizedBand);
        const ai = getGeminiClient();
        const response = await generateContentWithFallback(ai, {
          contents: `Generate a complete bilingual PEEL + Logical Thinking (A → B → C) training module calibrated up to Band 9.0 (learner starting target: Band ${normalizedBand.toFixed(1)}) for this IELTS Writing Task 2 prompt:
"${promptEn.trim()}"`,
          config: {
            systemInstruction: `You are an IELTS Writing curriculum architect creating a structured training module for Vietnamese learners using the PEEL + Logical Thinking (A → B → C) method.
Include:
- Bilingual prompt breakdown, 4 keywords, 3 common pitfalls in Vietnamese.
- Background knowledge in Vietnamese (title, summary, 3 keyFacts).
- EXACTLY 30 tiered high-value items in vocabList (collocations, phrasal verbs, prepositional phrases, academic patterns) with accurate IPA, pos ('n' | 'v' | 'adj' | 'phr' | 'phrasal v' | 'prep phr' | 'pattern'), meaningVi, exampleEn, exampleVi:
  * Items 1–10: Essential B1/B2 foundation vocabulary accessible for Band 4.5–5.5.
  * Items 11–20: Core B2/C1 vocabulary for Band 6.0–6.5.
  * Items 21–25: Advanced C1 collocations & prepositional phrases for Band 7.0–7.5.
  * Items 26–30: Sophisticated C2 nominalizations, hedging & idiomatic academic phrases for Band 8.0–9.0.
- 3 distinct approaches representing different valid IELTS stances/angles (each with Vietnamese PEEL outline including explicit causeA, mechanismB, outcomeC, default templateFrames calibrated for ${tierProfile.tierKey}, bandTemplates with frames for '4.5-5.5', '6.0-6.5', '7.0-7.5', and '8.0-9.0', and Vietnamese translationScaffolds for stages 01, 02, 03, 04, 05 where '01' has 2 sentences [Hook + Thesis], '02' and '03' follow the exact PEEL A→B→C + Example + Link ideas in body1/body2, and '04' has 2 sentences [Restate Thesis + Final Thought]).
- A fresh related independentPromptEn & independentPromptVi for Stage 06.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                categoryVi: { type: Type.STRING },
                questionTypeVi: { type: Type.STRING },
                titleVi: { type: Type.STRING },
                promptVi: { type: Type.STRING },
                keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                pitfallsVi: { type: Type.ARRAY, items: { type: Type.STRING } },
                backgroundKnowledgeVi: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    keyFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['title', 'summary', 'keyFacts'],
                },
                vocabList: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      ipa: { type: Type.STRING },
                      pos: { type: Type.STRING },
                      meaningVi: { type: Type.STRING },
                      exampleEn: { type: Type.STRING },
                      exampleVi: { type: Type.STRING },
                    },
                    required: ['term', 'ipa', 'pos', 'meaningVi', 'exampleEn', 'exampleVi'],
                  },
                },
                approaches: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      titleVi: { type: Type.STRING },
                      stanceEn: { type: Type.STRING },
                      stanceVi: { type: Type.STRING },
                      introVi: { type: Type.STRING },
                      body1: {
                        type: Type.OBJECT,
                        properties: {
                          pointVi: { type: Type.STRING },
                          explainChain: {
                            type: Type.OBJECT,
                            properties: {
                              causeA: { type: Type.STRING },
                              mechanismB: { type: Type.STRING },
                              outcomeC: { type: Type.STRING },
                            },
                            required: ['causeA', 'mechanismB', 'outcomeC'],
                          },
                          exampleVi: { type: Type.STRING },
                          linkVi: { type: Type.STRING },
                        },
                        required: ['pointVi', 'explainChain', 'exampleVi', 'linkVi'],
                      },
                      body2: {
                        type: Type.OBJECT,
                        properties: {
                          pointVi: { type: Type.STRING },
                          explainChain: {
                            type: Type.OBJECT,
                            properties: {
                              causeA: { type: Type.STRING },
                              mechanismB: { type: Type.STRING },
                              outcomeC: { type: Type.STRING },
                            },
                            required: ['causeA', 'mechanismB', 'outcomeC'],
                          },
                          exampleVi: { type: Type.STRING },
                          linkVi: { type: Type.STRING },
                        },
                        required: ['pointVi', 'explainChain', 'exampleVi', 'linkVi'],
                      },
                      conclusionVi: { type: Type.STRING },
                      templateFrames: {
                        type: Type.OBJECT,
                        properties: {
                          intro: { type: Type.STRING },
                          body1: { type: Type.STRING },
                          body2: { type: Type.STRING },
                          conclusion: { type: Type.STRING },
                        },
                        required: ['intro', 'body1', 'body2', 'conclusion'],
                      },
                      bandTemplates: {
                        type: Type.OBJECT,
                        properties: {
                          '4.5-5.5': {
                            type: Type.OBJECT,
                            properties: {
                              intro: { type: Type.STRING },
                              body1: { type: Type.STRING },
                              body2: { type: Type.STRING },
                              conclusion: { type: Type.STRING },
                            },
                            required: ['intro', 'body1', 'body2', 'conclusion'],
                          },
                          '6.0-6.5': {
                            type: Type.OBJECT,
                            properties: {
                              intro: { type: Type.STRING },
                              body1: { type: Type.STRING },
                              body2: { type: Type.STRING },
                              conclusion: { type: Type.STRING },
                            },
                            required: ['intro', 'body1', 'body2', 'conclusion'],
                          },
                          '7.0-7.5': {
                            type: Type.OBJECT,
                            properties: {
                              intro: { type: Type.STRING },
                              body1: { type: Type.STRING },
                              body2: { type: Type.STRING },
                              conclusion: { type: Type.STRING },
                            },
                            required: ['intro', 'body1', 'body2', 'conclusion'],
                          },
                          '8.0-9.0': {
                            type: Type.OBJECT,
                            properties: {
                              intro: { type: Type.STRING },
                              body1: { type: Type.STRING },
                              body2: { type: Type.STRING },
                              conclusion: { type: Type.STRING },
                            },
                            required: ['intro', 'body1', 'body2', 'conclusion'],
                          },
                        },
                        required: ['4.5-5.5', '6.0-6.5', '7.0-7.5', '8.0-9.0'],
                      },
                      translationScaffolds: {
                        type: Type.OBJECT,
                        properties: {
                          '01': { type: Type.STRING },
                          '02': { type: Type.STRING },
                          '03': { type: Type.STRING },
                          '04': { type: Type.STRING },
                          '05': { type: Type.STRING },
                        },
                        required: ['01', '02', '03', '04', '05'],
                      },
                    },
                    required: [
                      'titleVi',
                      'stanceEn',
                      'stanceVi',
                      'introVi',
                      'body1',
                      'body2',
                      'conclusionVi',
                      'templateFrames',
                      'bandTemplates',
                      'translationScaffolds',
                    ],
                  },
                },
                independentPromptEn: { type: Type.STRING },
                independentPromptVi: { type: Type.STRING },
              },
              required: [
                'categoryVi',
                'questionTypeVi',
                'titleVi',
                'promptVi',
                'keywords',
                'pitfallsVi',
                'backgroundKnowledgeVi',
                'vocabList',
                'approaches',
                'independentPromptEn',
                'independentPromptVi',
              ],
            },
          },
        });

        const generated = parseGeminiJson<Omit<IELTSTopic, 'id' | 'promptEn' | 'isCustom'>>(response.text);
        const topicId = `topic-custom-${crypto.randomUUID().slice(0, 6)}`;
        const fullTopic: IELTSTopic = {
          id: topicId,
          promptEn: promptEn.trim(),
          isCustom: true,
          ...generated,
          vocabList: (generated.vocabList || []).map((v, idx) => ({
            ...v,
            id: `${topicId}-v${idx + 1}`,
            stt: idx + 1,
          })),
          approaches: (generated.approaches || []).map((a, idx) => ({
            ...a,
            id: `${topicId}-app-${idx + 1}`,
          })),
        };

        const db = ensureDatabase();
        db.customTopics.push(fullTopic);
        saveDatabase(db);
        return { topic: fullTopic };
      };

      if (!IS_VERCEL && (req.query.async === '1' || req.headers['x-async-job'] === '1')) {
        const jobId = createAsyncAiJob(runTask);
        res.status(202).json({ jobId });
        return;
      }

      res.json(await runTask());
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Lỗi khi tạo đề bài mới bằng Gemini AI.';
      console.error('[AI Topic Error]', error);
      res.status(500).json({ error: msg });
    }
  });

  // Ensure unknown /api/* routes and /api errors always return JSON (never HTML/plain text)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint không tồn tại hoặc chưa được cấu hình.' });
  });

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status?: number }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const msg = err instanceof Error ? err.message : 'Lỗi máy chủ API không xác định.';
    console.error('[API Error Middleware]', err);
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(status).json({ error: msg });
    }
  });

  return app;
}

const app = createApp();
export { app };
export default app;

async function startLocalServer() {
  // Vite Dev Middleware or Static Production Build (disabled on Vercel Serverless)
  if (process.env.NODE_ENV !== 'production') {
    const vitePkg = 'vite';
    const { createServer: createViteServer } = await import(/* @vite-ignore */ vitePkg);
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).json({ error: 'Production build not found. Run npm run build first.' });
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IELTS Writing Task 2 Guided Studio listening on http://0.0.0.0:${PORT}`);
  });
}

if (!IS_VERCEL) {
  startLocalServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
