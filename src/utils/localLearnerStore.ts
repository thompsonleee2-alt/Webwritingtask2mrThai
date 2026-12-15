import { BUILTIN_TOPICS } from '../data/topics';
import type {
  AdminAccessAction,
  BandLevelRecord,
  IELTSTopic,
  LearnerAccessStatus,
  LearnerProfile,
  OwnerSessionInfo,
  QuickLearnerSummary,
  StageEvaluation,
  StageId,
  TopicProgress,
  WritingStageId,
} from '../types';
import {
  addMonthsToAccessExpiry,
  applyAdminAccessAction,
  computeEffectiveAccessStatus,
  type AdminAccessMutationOptions,
} from './accessControl';
import { deriveScryptHex } from './scryptBrowser';
import {
  evaluateAllTopicsBandMastery,
  getBandTierProfile,
  getMaxAllowedTargetBand,
  getRequiredTopicsForLevel,
  normalizeIeltsBand,
} from './bandRules';
import {
  applyTeacherStageUpdate,
  mergeLearnerProfiles,
  mergeTopicProgress,
  repairLearnerConsistency,
} from './progressMerge';

const LOCAL_DB_KEY = 't2_local_learners_fallback_v3';
const LEGACY_LOCAL_DB_KEY = 't2_local_learners_fallback_v2';
const LOCAL_DELETED_KEY = 't2_deleted_learners_v1';
const FAKE_SAMPLE_IDS = new Set(['learner-sample-hoang-nam', 'learner-sample-thao-vy']);
const FAKE_SAMPLE_EMAILS = new Set([
  'hoangnam.study@gmail.com',
  'thaovy.ielts@gmail.com',
  'hoangnam.ielts@gmail.com',
  'thaovy.writing@gmail.com',
]);
const LOCAL_OWNER_SESSION_TOKEN = 'local-owner-session';
const OWNER_EMAIL_LOWER = 'thompsonleee2@gmail.com';
const OWNER_SALT = 'lqt_ielts_studio_2026_salt';
const OWNER_HASH_HEX =
  '399939c8ca31fe3a6560d7cb9c4209b4436c0672d3d8763b3684f623498b7615511b437c7e1116be4954ea7bdc7fbee983a7502e5887bb278bfa09879e273058';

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

function buildCompletedLocalTopicProgress(topic: IELTSTopic, achievedBand: number): TopicProgress {
  const now = new Date().toISOString();
  const flashcardStatus: Record<string, 'mastered'> = {};
  topic.vocabList.slice(0, 25).forEach((v) => {
    flashcardStatus[v.id] = 'mastered';
  });

  const makeEval = (stageId: WritingStageId, text: string, score: number): StageEvaluation => ({
    stageId,
    submittedAt: now,
    learnerText: text,
    wordCount: text.split(/\s+/).filter(Boolean).length,
    scores: {
      tr: score,
      cc: score,
      lr: score,
      gra: score,
      overallBand: score,
    },
    passed: true,
    peelLogicScore: {
      pointClear: true,
      abcChainScore: 9,
      exampleRelevant: true,
      linkStrong: true,
      logicCommentVi: 'Lập luận PEEL và chuỗi nhân–quả A → B → C chặt chẽ, mạch lạc.',
    },
    summaryVi: `Bài viết đạt chuẩn Band ${score.toFixed(1)} với cấu trúc rõ ràng và từ vựng học thuật chính xác.`,
    criteriaFeedback: {
      trVi: 'Trả lời trực diện yêu cầu đề bài và giữ vững lập trường.',
      ccVi: 'Phát triển đoạn mạch lạc với liên từ phù hợp.',
      lrVi: 'Sử dụng tự nhiên các cụm collocation mục tiêu.',
      graVi: 'Kiểm soát tốt câu phức và cấu trúc điều kiện.',
    },
    errors: [],
    modelUpgradeEn: text,
  });

  const approach = topic.approaches[0];
  const d01 =
    approach?.bandTemplates?.['7.0-7.5']?.intro ||
    approach?.templateFrames?.intro ||
    `Sample introduction for ${topic.promptEn}`;
  const d02 =
    approach?.bandTemplates?.['7.0-7.5']?.body1 ||
    approach?.templateFrames?.body1 ||
    `Sample body paragraph 1 for ${topic.promptEn}`;
  const d03 =
    approach?.bandTemplates?.['7.0-7.5']?.body2 ||
    approach?.templateFrames?.body2 ||
    `Sample body paragraph 2 for ${topic.promptEn}`;
  const d04 =
    approach?.bandTemplates?.['7.0-7.5']?.conclusion ||
    approach?.templateFrames?.conclusion ||
    `In conclusion, this balanced approach addresses ${topic.titleVi}.`;
  const d05 = `${d01}\n\n${d02}\n\n${d03}\n\n${d04}`;
  const d06 = `Independent response for: ${topic.independentPromptEn}\n\n${d02}\n\n${d03}\n\n${d04}`;

  const e01 = makeEval('01', d01, achievedBand);
  const e02 = makeEval('02', d02, achievedBand);
  const e03 = makeEval('03', d03, achievedBand);
  const e04 = makeEval('04', d04, achievedBand);
  const e05 = makeEval('05', d05, achievedBand);
  const e06 = makeEval('06', d06, achievedBand);

  return {
    topicId: topic.id,
    selectedApproachId: approach?.id || '',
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
    drafts: { '01': d01, '02': d02, '03': d03, '04': d04, '05': d05, '06': d06 },
    stage06Brainstorm: {
      intro: 'Paraphrase đề bài độc lập và nêu lập trường rõ ràng.',
      body1: 'Point 1 -> Cause A -> Mechanism B -> Outcome C + Example thực tế.',
      body2: 'Point 2 -> Cause A -> Mechanism B -> Outcome C + Example thực tế.',
      conclusion: 'Khẳng định lại quan điểm và nhấn mạnh điều kiện bền vững.',
    },
    evaluations: { '01': e01, '02': e02, '03': e03, '04': e04, '05': e05, '06': e06 },
    evaluationHistory: [e01, e02, e03, e04, e05, e06],
    stage07Report: {
      generatedAt: now,
      overallSummaryVi: `Hoàn tất xuất sắc 8 bước từ nền tảng PEEL đến bài Tự viết độc lập ở mốc Band ${achievedBand.toFixed(1)}.`,
      strengthsVi: [
        'Giữ vững cấu trúc PEEL và chuỗi nguyên nhân – hệ quả A → B → C.',
        'Sử dụng chính xác các cụm collocations chủ đề.',
      ],
      nextPrioritiesVi: [
        'Tiếp tục đa dạng hóa cấu trúc đảo ngữ và mệnh đề phân từ ở Band cao hơn.',
      ],
      table1Errors: [],
      table2Upgrades: [],
    },
    stage08Review: {
      completedAt: now,
      lastScorePercent: 95,
      passed90: true,
      attempts: 1,
    },
  };
}

function buildLocalDemoLearner(): LearnerProfile {
  const now = new Date().toISOString();
  const tier2Topics = getRequiredTopicsForLevel(BUILTIN_TOPICS, 6.5);
  const tier3Topics = getRequiredTopicsForLevel(BUILTIN_TOPICS, 7.5);
  const topicProgress: Record<string, TopicProgress> = {};

  tier2Topics.forEach((t) => {
    topicProgress[t.id] = buildCompletedLocalTopicProgress(t, 6.5);
  });
  tier3Topics.forEach((t) => {
    topicProgress[t.id] = buildCompletedLocalTopicProgress(t, 7.5);
  });

  const levelHistory: BandLevelRecord[] = [
    {
      fromBand: 5.0,
      toBand: 6.5,
      tierKey: '6.0-6.5',
      completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      stage08ScorePercent: 96,
      completedTopics: tier2Topics.map((t) => ({
        topicId: t.id,
        questionTypeVi: t.questionTypeVi,
        titleVi: t.titleVi,
        examSourceVi: t.examSourceVi,
        achievedBand: 6.5,
      })),
    },
  ];

  return {
    id: 'learner-demo-thanh-nam',
    fullName: 'Nguyễn Thành Nam',
    email: 'thanhnam.demo@gmail.com',
    dob: '2004-05-12',
    currentBand: 6.5,
    targetBand: 7.5,
    isDemo: true,
    accessStatus: 'active',
    expiresAt: addMonthsToAccessExpiry(undefined, 12),
    grantedMonths: 12,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    lastActiveAt: now,
    activeTopicId: tier3Topics[0]?.id || 'topic-ai-automation',
    topicProgress,
    levelHistory,
  };
}

function seedDefaultLearners(): LearnerProfile[] {
  return [buildLocalDemoLearner()];
}

function filterOutFakeLearners(list: LearnerProfile[]): LearnerProfile[] {
  return list.filter((l) => {
    const em = String(l.email || '').trim().toLowerCase();
    return !FAKE_SAMPLE_IDS.has(l.id) && !FAKE_SAMPLE_EMAILS.has(em);
  });
}

function normalizeLegacyLocalLearners(list: LearnerProfile[]): LearnerProfile[] {
  return filterOutFakeLearners(list).map((l) => {
    const rawStatus = String(l.accessStatus ?? (l as unknown as { status?: string }).status ?? '')
      .trim()
      .toLowerCase();
    if (l.isDemo || !rawStatus || rawStatus === 'approved') {
      return {
        ...l,
        accessStatus: 'active' as LearnerAccessStatus,
        expiresAt: l.expiresAt || '',
        grantedMonths: l.grantedMonths || 0,
      };
    }
    return l;
  });
}

function loadLocalLearners(): LearnerProfile[] {
  try {
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LearnerProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const cleaned = normalizeLegacyLocalLearners(parsed);
        if (cleaned.length > 0) return cleaned;
      }
    }
    const legacyRaw = localStorage.getItem(LEGACY_LOCAL_DB_KEY);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw) as LearnerProfile[];
      if (Array.isArray(legacyParsed)) {
        const realLearners = normalizeLegacyLocalLearners(legacyParsed).filter(
          (l) => !l.isDemo && l.id !== 'learner-demo-minh-anh'
        );
        const migrated = [buildLocalDemoLearner(), ...realLearners];
        saveLocalLearners(migrated);
        return migrated;
      }
    }
  } catch {
    // ignore corrupted local storage
  }
  const seeded = seedDefaultLearners();
  saveLocalLearners(seeded);
  return seeded;
}

function saveLocalLearners(learners: LearnerProfile[]): void {
  try {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(learners));
  } catch {
    // ignore storage quota errors
  }
}

function summarizeLocalLearner(learner: LearnerProfile): QuickLearnerSummary {
  const order: StageId[] = ['00A', '00B', '01', '02', '03', '04', '05', '06', '07', '08'];
  let highestStage: StageId = '00A';
  let latestBand: number | undefined;
  let latestTime = 0;

  Object.values(learner.topicProgress || {}).forEach((prog) => {
    if (order.indexOf(prog.unlockedStage) > order.indexOf(highestStage)) {
      highestStage = prog.unlockedStage;
    }
    (prog.evaluationHistory || []).forEach((ev) => {
      const ts = new Date(ev.submittedAt).getTime();
      if (ts >= latestTime) {
        latestTime = ts;
        latestBand = ev.scores.overallBand;
      }
    });
  });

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

export async function forwardClientLeadToAppsScript(payload: {
  action: 'register' | 'login';
  fullName: string;
  email: string;
  dob: string;
  currentBand: number;
  targetBand: number;
  learnerId: string;
}): Promise<void> {
  const webhookUrl = (import.meta.env.VITE_APPS_SCRIPT_WEBHOOK_URL || '').trim();
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        source: 'trainers-for-writing-task-02',
        ...payload,
      }),
    });
  } catch {
    // ignore client webhook failures
  }
}

export function getLocalQuickLearners(): QuickLearnerSummary[] {
  return [...loadLocalLearners()]
    .sort((a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime())
    .map(summarizeLocalLearner);
}

export function localLoadDemoLearner(): LearnerProfile {
  const learners = loadLocalLearners();
  const idx = learners.findIndex(
    (l) => l.isDemo || l.id === 'learner-demo-thanh-nam' || l.id === 'learner-demo-minh-anh'
  );
  let demo = idx >= 0 ? learners[idx] : buildLocalDemoLearner();
  if (demo.fullName !== 'Nguyễn Thành Nam' || demo.id !== 'learner-demo-thanh-nam') {
    demo = buildLocalDemoLearner();
  }
  demo.lastActiveAt = new Date().toISOString();
  if (idx >= 0) {
    learners[idx] = demo;
  } else {
    learners.unshift(demo);
  }
  saveLocalLearners(learners);
  return demo;
}

export function localLoginLearner(payload: {
  learnerId?: string;
  fullName?: string;
  email?: string;
  dob?: string;
  currentBand?: number;
  targetBand?: number;
}): LearnerProfile {
  const learners = loadLocalLearners();

  if (payload.learnerId) {
    const idx = learners.findIndex((l) => l.id === payload.learnerId);
    if (idx < 0) {
      throw new Error('Không tìm thấy hồ sơ học viên này.');
    }
    const repairedFound = repairLearnerConsistency(learners[idx], BUILTIN_TOPICS).learner;
    repairedFound.lastActiveAt = new Date().toISOString();
    learners[idx] = repairedFound;
    saveLocalLearners(learners);
    return repairedFound;
  }

  const cleanName = (payload.fullName || '').trim();
  const cleanEmail = (payload.email || '').trim().toLowerCase();
  const cleanDob = (payload.dob || '').trim();
  const cleanCurrentBand = Math.min(8.5, normalizeIeltsBand(Number(payload.currentBand) || 5.5));
  const maxAllowedTarget = getMaxAllowedTargetBand(cleanCurrentBand);
  const parsedTarget = normalizeIeltsBand(
    Number(payload.targetBand) || Math.min(9.0, cleanCurrentBand + 1.0)
  );

  if (!cleanName || !cleanEmail || !cleanDob) {
    throw new Error('Vui lòng nhập đầy đủ Họ tên, Gmail và Ngày sinh.');
  }
  if (parsedTarget <= cleanCurrentBand || parsedTarget > maxAllowedTarget) {
    throw new Error(
      `Từ Band hiện tại ${cleanCurrentBand.toFixed(1)}, bạn chỉ được đặt Band mục tiêu từ ${(cleanCurrentBand + 0.5).toFixed(1)} đến tối đa ${maxAllowedTarget.toFixed(1)}.`
    );
  }

  const existingIdx = learners.findIndex((l) => l.email.toLowerCase() === cleanEmail);
  if (existingIdx >= 0) {
    const existing = learners[existingIdx];
    const existingCurrent = normalizeIeltsBand(existing.currentBand);
    const existingTarget = normalizeIeltsBand(existing.targetBand);
    const wantsHigherLevel =
      cleanCurrentBand > existingCurrent || parsedTarget > existingTarget;

    if (wantsHigherLevel) {
      const requiredTopics = getRequiredTopicsForLevel(BUILTIN_TOPICS, existingTarget);
      const mastery = evaluateAllTopicsBandMastery(existing, requiredTopics);
      const hasPassedStage08 = Object.values(existing.topicProgress || {}).some((p) =>
        Boolean(p?.stage08Review?.passed90)
      );
      if (!mastery.allTypesMetBand || !hasPassedStage08) {
        throw new Error(
          `Không thể tăng level cho hồ sơ ${existing.email}: bạn mới đạt ${mastery.completedCount}/${mastery.totalCount} dạng bài ở mốc Band ${existingCurrent.toFixed(1)} → ${existingTarget.toFixed(1)}. Hãy nhập đúng mốc Band hiện tại (${existingCurrent.toFixed(1)} → ${existingTarget.toFixed(1)}) để đăng nhập học tiếp.`
        );
      }
    }

    existing.fullName = cleanName;
    existing.dob = cleanDob;
    const repairedExisting = repairLearnerConsistency(existing, BUILTIN_TOPICS).learner;
    repairedExisting.lastActiveAt = new Date().toISOString();
    learners[existingIdx] = repairedExisting;
    saveLocalLearners(learners);
    return repairedExisting;
  }

  const now = new Date().toISOString();
  const firstTopic = getRequiredTopicsForLevel(BUILTIN_TOPICS, parsedTarget)[0] || BUILTIN_TOPICS[0];
  const newLearner: LearnerProfile = {
    id: `learner-${Math.random().toString(36).slice(2, 10)}`,
    fullName: cleanName,
    email: cleanEmail,
    dob: cleanDob,
    currentBand: cleanCurrentBand,
    targetBand: parsedTarget,
    isDemo: false,
    accessStatus: 'pending',
    expiresAt: '',
    grantedMonths: 0,
    createdAt: now,
    lastActiveAt: now,
    activeTopicId: firstTopic.id,
    topicProgress: {
      [firstTopic.id]: createInitialTopicProgress(
        firstTopic.id,
        firstTopic.approaches[0]?.id || ''
      ),
    },
  };
  learners.push(newLearner);
  saveLocalLearners(learners);
  return newLearner;
}

export function localSyncLearner(
  id: string,
  activeTopicId: string,
  topicProgress: Record<string, TopicProgress>,
  fallbackLearner?: LearnerProfile
): LearnerProfile | null {
  const learners = loadLocalLearners();
  let idx = learners.findIndex(
    (l) =>
      l.id === id ||
      (fallbackLearner?.email && l.email.toLowerCase() === fallbackLearner.email.toLowerCase())
  );
  if (idx < 0 && fallbackLearner && !fallbackLearner.isDemo) {
    learners.push(fallbackLearner);
    idx = learners.length - 1;
  }
  if (idx < 0) return null;
  const learner = learners[idx];
  const nowIso = new Date().toISOString();
  const nextActiveTopicId = activeTopicId || learner.activeTopicId;

  const mergedProgress: Record<string, TopicProgress> = {
    ...(learner.topicProgress || {}),
  };
  Object.entries(topicProgress || {}).forEach(([tId, prog]) => {
    const merged = mergeTopicProgress(
      mergedProgress[tId],
      prog,
      learner.lastActiveAt,
      nowIso
    );
    if (merged) {
      mergedProgress[tId] = merged;
    }
  });

  const updated: LearnerProfile = {
    ...learner,
    activeTopicId: nextActiveTopicId,
    topicProgress: mergedProgress,
    lastActiveAt: nowIso,
  };
  learners[idx] = updated;
  saveLocalLearners(learners);
  return updated;
}

export function localPromoteBand(
  id: string,
  decision: 'stay' | 'level_up',
  newTargetBand?: number,
  scorePercent?: number
): LearnerProfile {
  const learners = loadLocalLearners();
  const learner = learners.find((l) => l.id === id);
  if (!learner) {
    throw new Error('Không tìm thấy hồ sơ học viên.');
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
    saveLocalLearners(learners);
    return learner;
  }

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
    throw new Error(
      `Chưa thể chuyển level: Phải làm đủ ${mastery.totalCount}/${mastery.totalCount} dạng bài và đạt tối thiểu Band ${mastery.targetBand.toFixed(1)} (hiện đạt ${mastery.completedCount}/${mastery.totalCount}). Còn thiếu: ${pendingDetails}.`
    );
  }

  const passedStage08 = Boolean(activeProg?.stage08Review?.passed90) || Number(scorePercent) > 90;
  if (!passedStage08) {
    throw new Error(
      'Cần đạt trên 90% ở bài kiểm tra tổng hợp Giai đoạn 08 trước khi mở khóa nâng Band.'
    );
  }

  const achievedBand = Math.min(8.5, normalizeIeltsBand(learner.targetBand));
  const maxAllowed = getMaxAllowedTargetBand(achievedBand);
  const requestedTarget = normalizeIeltsBand(
    Number(newTargetBand) || Math.min(9.0, achievedBand + 0.5)
  );
  if (requestedTarget <= achievedBand || requestedTarget > maxAllowed) {
    throw new Error(
      `Sau khi đạt Band ${achievedBand.toFixed(1)}, bạn chỉ được nâng mục tiêu lên trong khoảng ${(achievedBand + 0.5).toFixed(1)} – ${maxAllowed.toFixed(1)}.`
    );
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
    nextLevelTopics.forEach((tTopic) => {
      learner.topicProgress[tTopic.id] = createInitialTopicProgress(
        tTopic.id,
        tTopic.approaches[0]?.id || '',
        promotionNowIso
      );
    });
  } else {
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
  learner.lastActiveAt = promotionNowIso;
  saveLocalLearners(learners);
  return learner;
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function isLocalOwnerToken(token: string | null | undefined): boolean {
  return token === LOCAL_OWNER_SESSION_TOKEN;
}

export async function localAdminLogin(
  email: string,
  password: string
): Promise<{ token: string; owner: OwnerSessionInfo }> {
  if (email.trim().toLowerCase() !== OWNER_EMAIL_LOWER) {
    throw new Error('Email hoặc mật khẩu định danh Chính chủ không chính xác.');
  }
  const derivedHex = await deriveScryptHex(password, OWNER_SALT);
  if (!timingSafeHexEqual(derivedHex, OWNER_HASH_HEX)) {
    throw new Error('Email hoặc mật khẩu định danh Chính chủ không chính xác.');
  }
  return {
    token: LOCAL_OWNER_SESSION_TOKEN,
    owner: {
      fullName: 'Lê Quốc Thái',
      email: 'Thompsonleee2@gmail.com',
      role: 'owner',
    },
  };
}

export function getLocalAllLearners(): LearnerProfile[] {
  return [...loadLocalLearners()].sort(
    (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
  );
}

interface DeletedRecord {
  id: string;
  email: string;
  deletedAt: string;
}

function loadLocalDeleted(): DeletedRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_DELETED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DeletedRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveLocalDeleted(list: DeletedRecord[]): void {
  try {
    localStorage.setItem(LOCAL_DELETED_KEY, JSON.stringify(list.slice(-100)));
  } catch {
    // ignore
  }
}

export function isLocallyDeleted(id?: string, email?: string): boolean {
  const list = loadLocalDeleted();
  const cleanEmail = (email || '').trim().toLowerCase();
  return list.some(
    (d) => (id && d.id === id) || (cleanEmail && d.email.toLowerCase() === cleanEmail)
  );
}

export function localDeleteLearner(id: string, email?: string): boolean {
  const learners = loadLocalLearners();
  const target = learners.find((l) => l.id === id);
  const resolvedEmail = (email || target?.email || '').trim().toLowerCase();
  if (id || resolvedEmail) {
    const deleted = loadLocalDeleted();
    if (!deleted.some((d) => d.id === id)) {
      deleted.push({ id, email: resolvedEmail, deletedAt: new Date().toISOString() });
      saveLocalDeleted(deleted);
    }
  }
  const next = learners.filter((l) => l.id !== id);
  if (next.length === learners.length) return false;
  saveLocalLearners(next);
  return true;
}

export function localFindLearnerSnapshot(
  id?: string,
  email?: string
): LearnerProfile | null {
  const cleanId = (id || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanId && !cleanEmail) return null;
  const learners = loadLocalLearners();
  const found = learners.find(
    (l) =>
      !l.isDemo &&
      ((cleanId && l.id === cleanId) ||
        (cleanEmail && l.email.trim().toLowerCase() === cleanEmail))
  );
  return found || null;
}

export function localUpsertLearnerSnapshot(
  learner: LearnerProfile,
  options?: { allowForceReset?: boolean }
): LearnerProfile {
  if (learner.isDemo) return learner;
  const learners = loadLocalLearners();
  const idx = learners.findIndex(
    (l) => l.id === learner.id || l.email.toLowerCase() === learner.email.toLowerCase()
  );
  let resolved = learner;
  if (idx >= 0) {
    resolved = options?.allowForceReset
      ? { ...learners[idx], ...learner }
      : mergeLearnerProfiles(learners[idx], learner);
    learners[idx] = resolved;
  } else {
    learners.push(resolved);
  }
  saveLocalLearners(learners);
  return resolved;
}

export function localUpdateLearnerAccess(
  id: string,
  action: AdminAccessAction,
  monthsOrOptions?: number | AdminAccessMutationOptions,
  fallbackLearner?: LearnerProfile
): LearnerProfile | null {
  const learners = loadLocalLearners();
  let idx = learners.findIndex((l) => l.id === id);
  if (idx < 0 && fallbackLearner) {
    learners.push(fallbackLearner);
    idx = learners.length - 1;
  }
  if (idx < 0) return null;
  const target = learners[idx];
  const options: AdminAccessMutationOptions =
    typeof monthsOrOptions === 'number' ? { months: monthsOrOptions } : monthsOrOptions || {};
  const mutatedAccess = applyAdminAccessAction(target, action, options);

  const updated: LearnerProfile = {
    ...target,
    accessStatus: mutatedAccess.accessStatus,
    expiresAt: mutatedAccess.expiresAt,
    grantedMonths: mutatedAccess.grantedMonths,
    accessUpdatedAt: mutatedAccess.accessUpdatedAt,
  };
  learners[idx] = updated;
  saveLocalLearners(learners);
  return updated;
}

export function localCheckLearnerAccessStatus(
  id: string,
  email?: string
): {
  deleted: boolean;
  accessStatus?: LearnerAccessStatus;
  expiresAt?: string;
  grantedMonths?: number;
} {
  if (isLocallyDeleted(id, email)) {
    return { deleted: true };
  }
  const learners = loadLocalLearners();
  const learner = learners.find(
    (l) => l.id === id || (email && l.email.toLowerCase() === email.toLowerCase())
  );
  if (!learner) {
    return { deleted: false };
  }
  const eff = computeEffectiveAccessStatus(learner);
  if (eff === 'expired' && learner.accessStatus !== 'expired') {
    learner.accessStatus = 'expired';
    saveLocalLearners(learners);
  }
  return {
    deleted: false,
    accessStatus: eff,
    expiresAt: learner.expiresAt || '',
    grantedMonths: learner.grantedMonths || 0,
  };
}

export function localResetLearnerStage(
  id: string,
  targetStage: StageId,
  topicId?: string,
  fallbackLearner?: LearnerProfile,
  allTopics: IELTSTopic[] = BUILTIN_TOPICS
): LearnerProfile | null {
  const learners = loadLocalLearners();
  let idx = learners.findIndex((l) => l.id === id);
  if (idx < 0 && fallbackLearner) {
    learners.push(fallbackLearner);
    idx = learners.length - 1;
  }
  if (idx < 0) return null;
  const updated = applyTeacherStageUpdate(
    learners[idx],
    targetStage,
    topicId,
    allTopics.length > 0 ? allTopics : BUILTIN_TOPICS
  );
  learners[idx] = updated;
  saveLocalLearners(learners);
  return updated;
}


