import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  IELTSTopic,
  LearnerProfile,
  QuickLearnerSummary,
  StageEvaluation,
  StageId,
  TopicProgress,
  WritingStageId,
} from './src/types.ts';
import {
  getBandTierProfile,
  getMaxAllowedTargetBand,
  normalizeIeltsBand,
} from './src/utils/bandRules.ts';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'studio-db.json');

const OWNER_EMAIL = 'thompsonleee2@gmail.com';
const OWNER_NAME = 'Lê Quốc Thái';
const OWNER_SALT = 'lqt_ielts_studio_2026_salt';
const OWNER_HASH_HEX =
  '399939c8ca31fe3a6560d7cb9c4209b4436c0672d3d8763b3684f623498b7615511b437c7e1116be4954ea7bdc7fbee983a7502e5887bb278bfa09879e273058';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const revokedTokens = new Set<string>();

interface StudioDatabase {
  learners: LearnerProfile[];
  customTopics: IELTSTopic[];
}

function createInitialTopicProgress(topicId: string, approachId: string): TopicProgress {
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
    id: 'learner-demo-minh-anh',
    fullName: 'Nguyễn Minh Anh',
    email: 'minhanh.ielts@gmail.com',
    dob: '2004-05-14',
    currentBand: 6.0,
    targetBand: 7.5,
    isDemo: true,
    createdAt,
    lastActiveAt: now,
    activeTopicId: 'topic-ai-automation',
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
            'Học viên Nguyễn Minh Anh đã hoàn thành xuất sắc toàn bộ lộ trình từ Giai đoạn 01 (Band 6.5) lên tới bài Tự viết độc lập Giai đoạn 06 (Band 7.5), đạt đúng mục tiêu Band 7.5 đề ra. Tư duy PEEL và chuỗi lập luận nhân–quả A → B → C được giữ vững khi chuyển sang đề bài mới.',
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
    },
  };
}

function buildFreshLoginableLearner(): LearnerProfile {
  const now = new Date(Date.now() - 3600000 * 12).toISOString();
  return {
    id: 'learner-sample-thao-vy',
    fullName: 'Lê Thảo Vy',
    email: 'thaovy.ielts@gmail.com',
    dob: '2005-09-20',
    currentBand: 5.0,
    targetBand: 6.5,
    isDemo: false,
    createdAt: now,
    lastActiveAt: now,
    activeTopicId: 'topic-ai-automation',
    topicProgress: {
      'topic-ai-automation': createInitialTopicProgress('topic-ai-automation', 'approach-balanced'),
    },
  };
}

function seedDatabase(): StudioDatabase {
  const demoLearner = buildFilledDemoLearner();

  const sampleLearner: LearnerProfile = {
    id: 'learner-sample-hoang-nam',
    fullName: 'Trần Hoàng Nam',
    email: 'hoangnam.study@gmail.com',
    dob: '2002-11-08',
    currentBand: 6.0,
    targetBand: 7.0,
    isDemo: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    lastActiveAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    activeTopicId: 'topic-ai-automation',
    topicProgress: {
      'topic-ai-automation': {
        topicId: 'topic-ai-automation',
        selectedApproachId: 'approach-balanced',
        stage00ACompleted: true,
        stage00B: {
          copiedToNotebook: true,
          flashcardStatus: {},
          flashcardsCompleted: true,
          quizPassed100: true,
          unmasteredIds: [],
          quizAttempts: 2,
        },
        unlockedStage: '02',
        drafts: {
          '01': 'In recent decades, the proliferation of artificial intelligence has transformed labor markets worldwide. While some argue that automation causes structural unemployment, I believe it offers long-term economic vitality provided that governments invest in workforce reskilling.',
        },
        evaluations: {
          '01': {
            stageId: '01',
            submittedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
            learnerText:
              'In recent decades, the proliferation of artificial intelligence has transformed labor markets worldwide. While some argue that automation causes structural unemployment, I believe it offers long-term economic vitality provided that governments invest in workforce reskilling.',
            wordCount: 38,
            scores: { tr: 7.0, cc: 7.0, lr: 7.5, gra: 7.0, overallBand: 7.0 },
            passed: true,
            peelLogicScore: {
              pointClear: true,
              abcChainScore: 8,
              exampleRelevant: true,
              linkStrong: true,
              logicCommentVi: 'Mở bài paraphrase sắc nét và nêu rõ lập trường có điều kiện (balanced conditional stance).',
            },
            summaryVi: 'Mở bài đạt chuẩn Band 7.0+, sử dụng tốt các collocations mục tiêu như proliferation, structural unemployment và workforce reskilling.',
            criteriaFeedback: {
              trVi: 'Trả lời trực tiếp câu hỏi với quan điểm rõ ràng.',
              ccVi: 'Mạch liên kết mượt mà bằng cấu trúc tương phản While... provided that...',
              lrVi: 'Từ vựng học thuật chính xác, tự nhiên.',
              graVi: 'Câu phức kiểm soát tốt, không lỗi ngữ pháp.',
            },
            errors: [],
            modelUpgradeEn:
              'In recent decades, the rapid proliferation of artificial intelligence has fundamentally reshaped global labor markets. Although critics contend that automation triggers structural unemployment, I maintain that it fosters sustainable economic vitality provided governments prioritize continuous workforce reskilling.',
          },
        },
        evaluationHistory: [],
      },
    },
  };

  const freshLearner = buildFreshLoginableLearner();

  return {
    learners: [demoLearner, sampleLearner, freshLearner],
    customTopics: [],
  };
}

function ensureDatabase(): StudioDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = seedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StudioDatabase;
    const rawLearners = Array.isArray(parsed.learners) ? parsed.learners : [];
    let mutated = false;

    let learners = rawLearners.map((l) => {
      if (l.id === 'learner-demo-minh-anh' || l.isDemo) {
        const prog = l.topicProgress?.['topic-ai-automation'];
        const evalCount = Object.keys(prog?.evaluations || {}).length;
        if (evalCount < 6 || !prog?.stage07Report || !prog?.stage06Brainstorm) {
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
      return {
        ...l,
        currentBand: normalizedCurrent,
        targetBand: Math.min(getMaxAllowedTargetBand(normalizedCurrent), Math.max(normalizedCurrent + 0.5, normalizedTarget)),
      };
    });

    if (!learners.some((l) => l.id === 'learner-demo-minh-anh' || l.isDemo)) {
      learners = [buildFilledDemoLearner(), ...learners];
      mutated = true;
    }

    if (!learners.some((l) => l.email.toLowerCase() === 'thaovy.ielts@gmail.com')) {
      learners = [...learners, buildFreshLoginableLearner()];
      mutated = true;
    }

    const result: StudioDatabase = {
      learners,
      customTopics: Array.isArray(parsed.customTopics) ? parsed.customTopics : [],
    };

    if (mutated) {
      saveDatabase(result);
    }
    return result;
  } catch {
    const fallback = seedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function saveDatabase(db: StudioDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

function verifyOwnerCredentials(email: string, password: string): boolean {
  if (email.trim().toLowerCase() !== OWNER_EMAIL) {
    return false;
  }
  const envPasscode = process.env.OWNER_PASSCODE?.trim();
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
  const payload = Buffer.from(
    JSON.stringify({
      email: OWNER_EMAIL,
      role: 'owner',
      exp: Date.now() + 1000 * 60 * 60 * 12,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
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
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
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

function requireOwner(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!verifyOwnerToken(token)) {
    res.status(401).json({ error: 'Phiên đăng nhập Chính chủ không hợp lệ hoặc đã hết hạn.' });
    return;
  }
  next();
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY chưa được cấu hình trong Settings > Secrets.');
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Ensure DB exists on startup
  ensureDatabase();

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, system: 'trainers-for-writing-task-02' });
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

  // Learner login / register / quick re-login
  app.post('/api/learners/login', (req, res) => {
    const { fullName, email, dob, currentBand, targetBand, learnerId } = req.body as {
      fullName?: string;
      email?: string;
      dob?: string;
      currentBand?: number;
      targetBand?: number;
      learnerId?: string;
    };

    const db = ensureDatabase();

    if (learnerId) {
      const found = db.learners.find((l) => l.id === learnerId);
      if (!found) {
        res.status(404).json({ error: 'Không tìm thấy hồ sơ học viên này.' });
        return;
      }
      found.lastActiveAt = new Date().toISOString();
      saveDatabase(db);
      res.json({ learner: found });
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

    const existing = db.learners.find((l) => l.email.toLowerCase() === cleanEmail);
    if (existing) {
      existing.fullName = cleanName;
      existing.dob = cleanDob;
      existing.currentBand = cleanCurrentBand;
      existing.targetBand = parsedTarget;
      existing.lastActiveAt = new Date().toISOString();
      saveDatabase(db);
      res.json({ learner: existing });
      return;
    }

    const now = new Date().toISOString();
    const newLearner: LearnerProfile = {
      id: `learner-${crypto.randomUUID().slice(0, 8)}`,
      fullName: cleanName,
      email: cleanEmail,
      dob: cleanDob,
      currentBand: cleanCurrentBand,
      targetBand: parsedTarget,
      isDemo: false,
      createdAt: now,
      lastActiveAt: now,
      activeTopicId: 'topic-ai-automation',
      topicProgress: {
        'topic-ai-automation': createInitialTopicProgress('topic-ai-automation', 'approach-balanced'),
      },
    };
    db.learners.push(newLearner);
    saveDatabase(db);
    res.json({ learner: newLearner });
  });

  // Demo profile loader (always returns the fully populated realistic Demo learner)
  app.post('/api/learners/demo', (_req, res) => {
    const db = ensureDatabase();
    let idx = db.learners.findIndex((l) => l.isDemo || l.id === 'learner-demo-minh-anh');
    if (idx < 0) {
      const seeded = buildFilledDemoLearner();
      db.learners.unshift(seeded);
      idx = 0;
    } else {
      const existing = db.learners[idx];
      const prog = existing.topicProgress?.['topic-ai-automation'];
      if (Object.keys(prog?.evaluations || {}).length < 6 || !prog?.stage07Report || !prog?.stage06Brainstorm) {
        db.learners[idx] = buildFilledDemoLearner(existing.createdAt);
      }
    }
    const demo = db.learners[idx];
    demo.lastActiveAt = new Date().toISOString();
    saveDatabase(db);
    res.json({ learner: demo });
  });

  // Auto-sync learner progress
  app.put('/api/learners/:id/sync', (req, res) => {
    const { id } = req.params;
    const { activeTopicId, topicProgress } = req.body as {
      activeTopicId?: string;
      topicProgress?: Record<string, TopicProgress>;
    };

    const db = ensureDatabase();
    const learner = db.learners.find((l) => l.id === id);
    if (!learner) {
      res.status(404).json({ error: 'Không tìm thấy học viên để đồng bộ.' });
      return;
    }

    if (typeof activeTopicId === 'string' && activeTopicId.trim()) {
      learner.activeTopicId = activeTopicId.trim();
    }
    if (topicProgress && typeof topicProgress === 'object') {
      learner.topicProgress = topicProgress;
    }
    learner.lastActiveAt = new Date().toISOString();
    saveDatabase(db);
    res.json({ syncedAt: learner.lastActiveAt, learner });
  });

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
      const achievedBand = Math.min(8.5, normalizeIeltsBand(learner.targetBand));
      const maxAllowed = getMaxAllowedTargetBand(achievedBand);
      const requestedTarget = normalizeIeltsBand(Number(newTargetBand) || Math.min(9.0, achievedBand + 0.5));

      if (requestedTarget <= achievedBand || requestedTarget > maxAllowed) {
        res.status(400).json({
          error: `Sau khi đạt Band ${achievedBand.toFixed(1)}, bạn chỉ được nâng mục tiêu lên trong khoảng ${(achievedBand + 0.5).toFixed(1)} – ${maxAllowed.toFixed(1)}.`,
        });
        return;
      }

      learner.currentBand = achievedBand;
      learner.targetBand = requestedTarget;

      if (activeProg) {
        activeProg.stage08Review = {
          completedAt: new Date().toISOString(),
          lastScorePercent: Number(scorePercent) || activeProg.stage08Review?.lastScorePercent || 100,
          passed90: true,
          attempts: (activeProg.stage08Review?.attempts || 0) + 1,
          decision: 'level_up',
          promotedToBand: requestedTarget,
        };
        activeProg.unlockedStage = '00A';
        activeProg.stage00ACompleted = false;
        activeProg.stage00B = {
          copiedToNotebook: false,
          flashcardStatus: {},
          flashcardsCompleted: false,
          quizPassed100: false,
          unmasteredIds: [],
          quizAttempts: 0,
        };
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

  app.post('/api/admin/logout', (req, res) => {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/learners', requireOwner, (_req, res) => {
    const db = ensureDatabase();
    const learners = [...db.learners].sort(
      (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
    );
    res.json({ learners, customTopics: db.customTopics });
  });

  app.delete('/api/admin/learners/:id', requireOwner, (req, res) => {
    const { id } = req.params;
    const db = ensureDatabase();
    const before = db.learners.length;
    db.learners = db.learners.filter((l) => l.id !== id);
    if (db.learners.length === before) {
      res.status(404).json({ error: 'Không tìm thấy học viên.' });
      return;
    }
    saveDatabase(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/learners/:id/reset-stage', requireOwner, (req, res) => {
    const { id } = req.params;
    const { topicId, targetStage } = req.body as { topicId?: string; targetStage?: StageId };
    const db = ensureDatabase();
    const learner = db.learners.find((l) => l.id === id);
    if (!learner) {
      res.status(404).json({ error: 'Không tìm thấy học viên.' });
      return;
    }
    const tId = topicId || learner.activeTopicId;
    if (learner.topicProgress[tId] && targetStage) {
      learner.topicProgress[tId].unlockedStage = targetStage;
      if (targetStage === '00A') {
        learner.topicProgress[tId].stage00ACompleted = false;
      }
      saveDatabase(db);
    }
    res.json({ learner });
  });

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

      const ai = getGeminiClient();
      const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
      const normalizedTargetBand = normalizeIeltsBand(targetBand || 7.0);
      const tierProfile = getBandTierProfile(normalizedTargetBand);

      const stageExpectation =
        stageId === '05'
          ? 'This is Stage 05 (Full Essay Translation). Expect a complete 4-paragraph IELTS Task 2 essay (~240-320 words) faithfully expressing the Vietnamese PEEL + A->B->C outline.'
          : stageId === '06'
            ? 'This is Stage 06 (Independent Writing). Expect a complete, original, well-developed IELTS Task 2 essay (250+ words) applying PEEL + A->B->C causal logic independently without Vietnamese scaffolding.'
            : `This is Stage ${stageId} (${stageTitle}). Evaluate how accurately, academically, and cohesively the learner translated/developed this specific paragraph from the Vietnamese PEEL + A->B->C scaffold.`;

      const systemInstruction = `You are a veteran IELTS Writing Task 2 Examiner and PEEL + Logical Thinking (A -> B -> C causal chain) Coach working in Lê Quốc Thái's Guided Studio.
Evaluate the learner's English writing strictly against official IELTS Writing Task 2 band descriptors (TR, CC, LR, GRA) strictly on the official 0.5-band IELTS scale (4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0 — NEVER return 6.9, 7.1, etc.).
CRITICAL GRADING RULES:
1. A learner ONLY passes if ALL FOUR criteria (TR, CC, LR, GRA) are strictly > 6.0 (meaning at least 6.5 on every single criterion).
2. Calibrate Lexical Resource & Grammatical Range feedback to the learner's Target Band ${normalizedTargetBand.toFixed(1)} (${tierProfile.titleVi}):
   - Expected Lexis: ${tierProfile.lexicalNoteVi}
   - Expected Grammar: ${tierProfile.grammarNoteVi}
3. Be fair, realistic, and encouraging, never rubber-stamping weak work:
   - If there is Vietnamese text left untranslated, severe grammar breakdowns, off-topic claims, or missing PEEL A->B->C causal logic (jumping from A straight to C without explaining mechanism B), score the affected criterion <= 6.0.
   - For Stage 05 or 06, if total length is far under 220 words, TR and CC must be <= 6.0.
   - If the paragraph/essay is written in clear, natural academic English, follows the PEEL + A->B->C causal steps, uses target collocations appropriately, and has only minor slips, award 6.5 to 8.5 appropriately.
4. Provide all coaching explanations, summary, error analyses, and improvement principles in natural, clear Vietnamese (keeping English examples/quotes in English).
5. Extract 1 to 5 concrete errors or upgrade opportunities into the "errors" array with exact quotes from the learner's text, errorGroup ('TR' | 'CC' | 'LR' | 'GRA' | 'Logic A→B→C'), Band ${Math.max(7.5, normalizedTargetBand).toFixed(1)} corrected versions, and memorable improvement principles.`;

      const userPrompt = `IELTS Task 2 Prompt: "${promptEn}"
Selected Approach: ${approachTitleVi}
Stage: ${stageId} — ${stageTitle}
${stageExpectation}
Learner Target Band: ${normalizedTargetBand.toFixed(1)} (${tierProfile.titleVi})
Target Collocations / Vocabulary (${tierProfile.vocabCount} items) to leverage: ${targetVocabTerms.join(', ')}

Vietnamese Outline / Scaffold:
${vietnameseScaffold}

Learner's Submitted English Text (${wordCount} words):
"""
${cleanText}
"""`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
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

      const rawJson = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawJson) as Omit<
        StageEvaluation,
        'stageId' | 'submittedAt' | 'learnerText' | 'wordCount' | 'passed'
      >;

      const tr = roundToHalfBand(parsed.scores.tr);
      const cc = roundToHalfBand(parsed.scores.cc);
      const lr = roundToHalfBand(parsed.scores.lr);
      const gra = roundToHalfBand(parsed.scores.gra);
      const overallBand = roundToHalfBand((tr + cc + lr + gra) / 4);
      const passed = tr > 6.0 && cc > 6.0 && lr > 6.0 && gra > 6.0;

      const normalizedErrors = (parsed.errors || []).map((err) => {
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
        peelLogicScore: parsed.peelLogicScore,
        summaryVi: parsed.summaryVi,
        criteriaFeedback: parsed.criteriaFeedback,
        errors: normalizedErrors,
        modelUpgradeEn: parsed.modelUpgradeEn,
      };

      res.json({ evaluation });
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

      const ai = getGeminiClient();

      const condensedHistory = evaluations.map((ev) => ({
        stageId: ev.stageId,
        scores: ev.scores,
        learnerText: ev.learnerText,
        errors: ev.errors,
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Learner: ${learnerName} (Target Band ${targetBand})
Topic: ${topicTitleVi} (${promptEn})
Submissions across stages 01-06:
${JSON.stringify(condensedHistory, null, 2)}`,
        config: {
          systemInstruction: `You are an IELTS Writing Task 2 Senior Examiner synthesizing Stage 07 Diagnostic Report in Vietnamese (with English sentence quotes and Band 7.5+ English rewrites).
Produce:
1. overallSummaryVi: holistic review of the learner's progression from Stage 01 to Stage 06.
2. strengthsVi: 3 concrete strengths observed.
3. nextPrioritiesVi: 3 focused priorities to reach or exceed Target Band.
4. table1Errors (Bảng 1 — Nhóm lỗi & Trích dẫn câu sai): 5 to 8 rows extracting real error patterns across TR, CC, LR, GRA, Logic A→B→C directly quoting from the learner's submissions.
5. table2Upgrades (Bảng 2 — Câu sửa chuẩn Band 7.5+ & Nguyên tắc cải thiện): corresponding 5 to 8 rows pairing each original sentence with an elevated Band 7.5+ version and a clear Vietnamese takeaway rule.`,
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

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({
        report: {
          generatedAt: new Date().toISOString(),
          ...parsed,
        },
      });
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

      const ai = getGeminiClient();
      const normalizedTarget = normalizeIeltsBand(Number(targetBand) || 7.0);
      const tierProfile = getBandTierProfile(normalizedTarget);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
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
Return concise Vietnamese feedback and one model Band ${normalizedTarget.toFixed(1)}+ English sentence.`,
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

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        scorePercent: number;
        passed: boolean;
        feedbackVi: string;
        modelAnswerEn: string;
      };
      const clampedScore = Math.max(0, Math.min(100, Math.round(parsed.scorePercent || 0)));

      res.json({
        result: {
          scorePercent: clampedScore,
          passed: clampedScore >= 80,
          feedbackVi: parsed.feedbackVi,
          modelAnswerEn: parsed.modelAnswerEn,
        },
      });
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

      const normalizedBand = normalizeIeltsBand(Number(targetBand) || 7.5);
      const tierProfile = getBandTierProfile(normalizedBand);
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate a complete bilingual PEEL + Logical Thinking (A → B → C) training module calibrated up to Band 9.0 (learner starting target: Band ${normalizedBand.toFixed(1)}) for this IELTS Writing Task 2 prompt:
"${promptEn.trim()}"`,
        config: {
          systemInstruction: `You are an IELTS Writing curriculum architect creating a structured training module for Vietnamese learners using the PEEL + Logical Thinking (A → B → C) method.
Include:
- Bilingual prompt breakdown, 4 keywords, 3 common pitfalls in Vietnamese.
- Background knowledge in Vietnamese (title, summary, 3 keyFacts).
- EXACTLY 30 tiered high-value items in vocabList (collocations, phrasal verbs, prepositional phrases, academic patterns) with accurate IPA, pos ('n' | 'v' | 'adj' | 'phr' | 'phrasal v' | 'prep phr' | 'pattern'), meaningVi, exampleEn, exampleVi:
  * Items 1–20: Core B2/C1 vocabulary for Band 6.0–6.5.
  * Items 21–25: Advanced C1 collocations & prepositional phrases for Band 7.0–7.5.
  * Items 26–30: Sophisticated C2 nominalizations, hedging & idiomatic academic phrases for Band 8.0–9.0.
- 2 distinct approaches (each with Vietnamese PEEL outline including explicit causeA, mechanismB, outcomeC, default templateFrames calibrated for ${tierProfile.tierKey}, bandTemplates with frames for '6.0-6.5', '7.0-7.5', and '8.0-9.0', and Vietnamese translationScaffolds for stages 01, 02, 03, 04, 05).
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
                      required: ['6.0-6.5', '7.0-7.5', '8.0-9.0'],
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

      const generated = JSON.parse((response.text ?? '{}').trim());
      const topicId = `topic-custom-${crypto.randomUUID().slice(0, 6)}`;
      const fullTopic: IELTSTopic = {
        id: topicId,
        promptEn: promptEn.trim(),
        isCustom: true,
        ...generated,
        vocabList: (generated.vocabList || []).map((v: Record<string, string>, idx: number) => ({
          id: `${topicId}-v${idx + 1}`,
          stt: idx + 1,
          ...v,
        })),
        approaches: (generated.approaches || []).map((a: Record<string, unknown>, idx: number) => ({
          id: `${topicId}-app-${idx + 1}`,
          ...a,
        })),
      };

      const db = ensureDatabase();
      db.customTopics.push(fullTopic);
      saveDatabase(db);
      res.json({ topic: fullTopic });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Lỗi khi tạo đề bài mới bằng Gemini AI.';
      console.error('[AI Topic Error]', error);
      res.status(500).json({ error: msg });
    }
  });

  // Vite Dev Middleware or Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IELTS Writing Task 2 Guided Studio listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
