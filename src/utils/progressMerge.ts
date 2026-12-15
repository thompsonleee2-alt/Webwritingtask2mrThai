import type {
  BandLevelRecord,
  IELTSTopic,
  LearnerProfile,
  StageEvaluation,
  StageId,
  TopicProgress,
  WritingStageId,
} from '../types.ts';
import { computeEffectiveAccessStatus } from './accessControl.ts';
import {
  getRequiredTopicsForLevel,
  getTopicsVisibleForLearner,
  normalizeIeltsBand,
} from './bandRules.ts';

export const STAGE_ORDER: StageId[] = [
  '00A',
  '00B',
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
];

const WRITING_STAGES: WritingStageId[] = ['01', '02', '03', '04', '05', '06'];

export function getStageRank(stage?: StageId | string): number {
  if (!stage) return 0;
  const idx = STAGE_ORDER.indexOf(stage as StageId);
  return idx >= 0 ? idx : 0;
}

export function maxStageId(a?: StageId, b?: StageId): StageId {
  return getStageRank(a) >= getStageRank(b) ? (a || '00A') : (b || '00A');
}

export function getTopicProgressWeight(prog?: TopicProgress): number {
  if (!prog) return 0;
  const rank = getStageRank(prog.unlockedStage);
  const evalCount = WRITING_STAGES.filter((st) => Boolean(prog.evaluations?.[st])).length;
  const draftCount = WRITING_STAGES.filter(
    (st) => typeof prog.drafts?.[st] === 'string' && prog.drafts[st]!.trim().length > 0
  ).length;
  return (
    rank * 100 +
    (prog.stage00ACompleted ? 20 : 0) +
    (prog.stage00B?.copiedToNotebook ? 5 : 0) +
    (prog.stage00B?.flashcardsCompleted ? 10 : 0) +
    (prog.stage00B?.quizPassed100 ? 30 : 0) +
    evalCount * 15 +
    draftCount * 3 +
    (prog.stage07Report ? 10 : 0) +
    (prog.stage08Review?.passed90 ? 15 : 0)
  );
}

export function getLearnerProgressWeight(learner?: Partial<LearnerProfile> | null): number {
  if (!learner?.topicProgress) return 0;
  return Object.values(learner.topicProgress).reduce(
    (sum, prog) => sum + getTopicProgressWeight(prog),
    0
  );
}

export function hasMeaningfulLearnerProgress(learner?: Partial<LearnerProfile> | null): boolean {
  return getLearnerProgressWeight(learner) > 0;
}

function parseIsoMs(iso?: string): number {
  if (!iso) return 0;
  const ms = new Date(iso).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function getEvaluationCompletenessScore(ev?: StageEvaluation): number {
  if (!ev) return -1;
  let score = 0;
  if (ev.wordCount > 0) score += 100;
  if (ev.learnerText && !ev.learnerText.startsWith('[Đồng bộ tiến độ')) score += 50;
  if (ev.passed) score += 20;
  if (ev.errors && ev.errors.length > 0) score += 5;
  return score;
}

export function mergeTopicProgress(
  base?: TopicProgress,
  incoming?: TopicProgress,
  baseLastActiveAt?: string,
  incomingLastActiveAt?: string
): TopicProgress | undefined {
  if (!base && !incoming) return undefined;
  if (!base) return incoming;
  if (!incoming) return base;

  const baseResetMs = parseIsoMs(base.progressResetAt);
  const incResetMs = parseIsoMs(incoming.progressResetAt);
  const baseActiveMs = parseIsoMs(baseLastActiveAt);
  const incActiveMs = parseIsoMs(incomingLastActiveAt);

  // Honor an explicit teacher reset ONLY if the reset timestamp is strictly newer than the other side's activity
  if (incResetMs > baseResetMs && incResetMs > baseActiveMs) {
    return incoming;
  }
  if (baseResetMs > incResetMs && baseResetMs > incActiveMs) {
    return base;
  }

  const baseWeight = getTopicProgressWeight(base);
  const incWeight = getTopicProgressWeight(incoming);
  const primary = incWeight >= baseWeight ? incoming : base;
  const secondary = incWeight >= baseWeight ? base : incoming;

  let higherStage = maxStageId(base.unlockedStage, incoming.unlockedStage);

  const mergedDrafts: Partial<Record<WritingStageId, string>> = {};
  WRITING_STAGES.forEach((st) => {
    const pDraft = primary.drafts?.[st];
    const sDraft = secondary.drafts?.[st];
    const pClean = typeof pDraft === 'string' && pDraft.trim().length > 0 ? pDraft : '';
    const sClean = typeof sDraft === 'string' && sDraft.trim().length > 0 ? sDraft : '';
    if (pClean && sClean) {
      mergedDrafts[st] = incActiveMs >= baseActiveMs
        ? (incoming.drafts?.[st]?.trim() ? incoming.drafts[st] : pClean)
        : (base.drafts?.[st]?.trim() ? base.drafts[st] : pClean);
    } else if (pClean || sClean) {
      mergedDrafts[st] = pClean || sClean;
    }
  });

  const mergedEvals: Partial<Record<WritingStageId, StageEvaluation>> = {
    ...(secondary.evaluations || {}),
  };
  WRITING_STAGES.forEach((st) => {
    const pEv = primary.evaluations?.[st];
    const sEv = secondary.evaluations?.[st];
    if (!pEv && !sEv) return;
    if (!pEv) {
      mergedEvals[st] = sEv;
      return;
    }
    if (!sEv) {
      mergedEvals[st] = pEv;
      return;
    }
    const pScore = getEvaluationCompletenessScore(pEv);
    const sScore = getEvaluationCompletenessScore(sEv);
    if (pScore !== sScore) {
      mergedEvals[st] = pScore > sScore ? pEv : sEv;
    } else {
      mergedEvals[st] = parseIsoMs(pEv.submittedAt) >= parseIsoMs(sEv.submittedAt) ? pEv : sEv;
    }
  });

  // Heal unlockedStage if merged evaluations show higher passed milestones
  if (mergedEvals['06']?.passed) {
    higherStage = maxStageId(higherStage, '08');
  } else {
    for (let i = WRITING_STAGES.length - 1; i >= 0; i--) {
      const st = WRITING_STAGES[i];
      if (mergedEvals[st]?.passed) {
        const nextIdx = Math.min(STAGE_ORDER.length - 1, getStageRank(st) + 1);
        higherStage = maxStageId(higherStage, STAGE_ORDER[nextIdx]);
        break;
      }
    }
  }

  const historyMap = new Map<string, StageEvaluation>();
  [...(secondary.evaluationHistory || []), ...(primary.evaluationHistory || [])].forEach((ev) => {
    if (!ev) return;
    const key = `${ev.stageId}|${ev.submittedAt}|${ev.wordCount}`;
    const existing = historyMap.get(key);
    if (
      !existing ||
      getEvaluationCompletenessScore(ev) > getEvaluationCompletenessScore(existing)
    ) {
      historyMap.set(key, ev);
    }
  });
  const mergedHistory = Array.from(historyMap.values()).sort(
    (a, b) => parseIsoMs(a.submittedAt) - parseIsoMs(b.submittedAt)
  );

  const quizPassed100 = Boolean(
    primary.stage00B?.quizPassed100 ||
      secondary.stage00B?.quizPassed100 ||
      getStageRank(higherStage) >= getStageRank('01')
  );

  const mergedFlashcards = {
    ...(secondary.stage00B?.flashcardStatus || {}),
    ...(primary.stage00B?.flashcardStatus || {}),
  };

  const mergedBrainstorm =
    primary.stage06Brainstorm || secondary.stage06Brainstorm
      ? {
          intro:
            primary.stage06Brainstorm?.intro || secondary.stage06Brainstorm?.intro || '',
          body1:
            primary.stage06Brainstorm?.body1 || secondary.stage06Brainstorm?.body1 || '',
          body2:
            primary.stage06Brainstorm?.body2 || secondary.stage06Brainstorm?.body2 || '',
          conclusion:
            primary.stage06Brainstorm?.conclusion ||
            secondary.stage06Brainstorm?.conclusion ||
            '',
        }
      : undefined;

  const mergedReport =
    primary.stage07Report && secondary.stage07Report
      ? parseIsoMs(primary.stage07Report.generatedAt) >=
        parseIsoMs(secondary.stage07Report.generatedAt)
        ? primary.stage07Report
        : secondary.stage07Report
      : primary.stage07Report || secondary.stage07Report;

  const mergedReview = (() => {
    const a = primary.stage08Review;
    const b = secondary.stage08Review;
    if (!a) return b;
    if (!b) return a;
    if (a.passed90 !== b.passed90) return a.passed90 ? a : b;
    if ((a.attempts || 0) !== (b.attempts || 0)) {
      return (a.attempts || 0) >= (b.attempts || 0) ? a : b;
    }
    return parseIsoMs(a.completedAt) >= parseIsoMs(b.completedAt) ? a : b;
  })();

  const latestReset =
    baseResetMs >= incResetMs ? base.progressResetAt : incoming.progressResetAt;

  return {
    ...secondary,
    ...primary,
    topicId: primary.topicId || secondary.topicId,
    selectedApproachId: primary.selectedApproachId || secondary.selectedApproachId || '',
    stage00ACompleted: Boolean(
      primary.stage00ACompleted || secondary.stage00ACompleted || getStageRank(higherStage) >= 1
    ),
    stage00B: {
      copiedToNotebook: Boolean(
        primary.stage00B?.copiedToNotebook ||
          secondary.stage00B?.copiedToNotebook ||
          quizPassed100
      ),
      flashcardStatus: mergedFlashcards,
      flashcardsCompleted: Boolean(
        primary.stage00B?.flashcardsCompleted ||
          secondary.stage00B?.flashcardsCompleted ||
          quizPassed100
      ),
      quizPassed100,
      unmasteredIds: quizPassed100
        ? []
        : primary.stage00B?.unmasteredIds?.length
          ? primary.stage00B.unmasteredIds
          : secondary.stage00B?.unmasteredIds || [],
      quizAttempts: Math.max(
        primary.stage00B?.quizAttempts || 0,
        secondary.stage00B?.quizAttempts || 0
      ),
    },
    unlockedStage: higherStage,
    drafts: mergedDrafts,
    ...(mergedBrainstorm ? { stage06Brainstorm: mergedBrainstorm } : {}),
    evaluations: mergedEvals,
    evaluationHistory: mergedHistory,
    ...(mergedReport ? { stage07Report: mergedReport } : {}),
    ...(mergedReview ? { stage08Review: mergedReview } : {}),
    ...(latestReset ? { progressResetAt: latestReset } : {}),
  };
}

export function pickNewerAccessFields(base: LearnerProfile, incoming: LearnerProfile) {
  const baseStatus = computeEffectiveAccessStatus(base);
  const incStatus = computeEffectiveAccessStatus(incoming);
  const baseAccessTs = parseIsoMs(base.accessUpdatedAt);
  const incomingAccessTs = parseIsoMs(incoming.accessUpdatedAt);

  if (incomingAccessTs > baseAccessTs) {
    return {
      accessStatus: incStatus,
      expiresAt: incoming.expiresAt || '',
      grantedMonths: incoming.grantedMonths || 0,
      accessUpdatedAt: incoming.accessUpdatedAt,
    };
  }
  if (baseAccessTs > incomingAccessTs) {
    return {
      accessStatus: baseStatus,
      expiresAt: base.expiresAt || '',
      grantedMonths: base.grantedMonths || 0,
      accessUpdatedAt: base.accessUpdatedAt,
    };
  }

  const baseMonths = base.grantedMonths || 0;
  const incMonths = incoming.grantedMonths || 0;

  if (incStatus === 'locked' && baseStatus !== 'locked') {
    return {
      accessStatus: incStatus,
      expiresAt: incoming.expiresAt || base.expiresAt || '',
      grantedMonths: Math.max(baseMonths, incMonths),
      accessUpdatedAt: incoming.accessUpdatedAt || base.accessUpdatedAt,
    };
  }
  if (baseStatus === 'locked' && incStatus !== 'locked') {
    return {
      accessStatus: baseStatus,
      expiresAt: base.expiresAt || incoming.expiresAt || '',
      grantedMonths: Math.max(baseMonths, incMonths),
      accessUpdatedAt: base.accessUpdatedAt || incoming.accessUpdatedAt,
    };
  }
  if (
    (incStatus !== 'pending' && baseStatus === 'pending') ||
    incMonths > baseMonths ||
    Boolean(incoming.expiresAt && !base.expiresAt)
  ) {
    return {
      accessStatus: incStatus,
      expiresAt: incoming.expiresAt || base.expiresAt || '',
      grantedMonths: Math.max(baseMonths, incMonths),
      accessUpdatedAt: incoming.accessUpdatedAt || base.accessUpdatedAt,
    };
  }
  return {
    accessStatus: baseStatus,
    expiresAt: base.expiresAt || incoming.expiresAt || '',
    grantedMonths: Math.max(baseMonths, incMonths),
    accessUpdatedAt: base.accessUpdatedAt || incoming.accessUpdatedAt,
  };
}

function mergeLevelHistory(
  a?: BandLevelRecord[],
  b?: BandLevelRecord[]
): BandLevelRecord[] | undefined {
  const listA = a || [];
  const listB = b || [];
  if (listA.length === 0 && listB.length === 0) return undefined;
  const map = new Map<string, BandLevelRecord>();
  [...listA, ...listB].forEach((rec) => {
    if (!rec) return;
    map.set(`${rec.tierKey}|${rec.toBand}|${rec.completedAt}`, rec);
  });
  return Array.from(map.values()).sort(
    (x, y) => parseIsoMs(x.completedAt) - parseIsoMs(y.completedAt)
  );
}

export function mergeLearnerProfiles(
  base: LearnerProfile,
  incoming: LearnerProfile
): LearnerProfile {
  const baseTs = parseIsoMs(base.lastActiveAt);
  const incomingTs = parseIsoMs(incoming.lastActiveAt);
  const baseWeight = getLearnerProgressWeight(base);
  const incWeight = getLearnerProgressWeight(incoming);

  // Prefer the record that actually has newer activity OR more progress for metadata fields
  const primary = incomingTs >= baseTs ? incoming : base;
  const secondary = incomingTs >= baseTs ? base : incoming;
  const resolvedAccess = pickNewerAccessFields(base, incoming);

  const allTopicIds = new Set<string>([
    ...Object.keys(base.topicProgress || {}),
    ...Object.keys(incoming.topicProgress || {}),
  ]);

  const mergedTopicProgress: Record<string, TopicProgress> = {};
  allTopicIds.forEach((tId) => {
    const merged = mergeTopicProgress(
      base.topicProgress?.[tId],
      incoming.topicProgress?.[tId],
      base.lastActiveAt,
      incoming.lastActiveAt
    );
    if (merged) {
      mergedTopicProgress[tId] = merged;
    }
  });

  // Choose activeTopicId intelligently: prefer newer if it has progress, otherwise whichever has higher progress
  let activeTopicId = primary.activeTopicId || secondary.activeTopicId;
  if (getTopicProgressWeight(mergedTopicProgress[primary.activeTopicId]) === 0) {
    if (incWeight !== baseWeight) {
      const higherSource = incWeight > baseWeight ? incoming : base;
      if (higherSource.activeTopicId && mergedTopicProgress[higherSource.activeTopicId]) {
        activeTopicId = higherSource.activeTopicId;
      }
    } else if (
      secondary.activeTopicId &&
      secondary.activeTopicId !== primary.activeTopicId &&
      mergedTopicProgress[secondary.activeTopicId]
    ) {
      // When neither has weight > 0 (e.g., cold-start placeholder vs Sheet/Cloud topic 2 at 00A), keep existing non-empty topic
      activeTopicId = secondary.activeTopicId;
    }
  }

  const earliestCreated =
    [base.createdAt, incoming.createdAt]
      .filter(Boolean)
      .sort((a, b) => parseIsoMs(a) - parseIsoMs(b))[0] || primary.createdAt;

  const latestActive =
    [base.lastActiveAt, incoming.lastActiveAt]
      .filter(Boolean)
      .sort((a, b) => parseIsoMs(b) - parseIsoMs(a))[0] || primary.lastActiveAt;

  const mergedLevelHistory = mergeLevelHistory(base.levelHistory, incoming.levelHistory);

  // Preserve higher Band progression if one record has levelHistory promotions
  const primaryBandScore = (primary.targetBand || 0) + (primary.levelHistory?.length || 0) * 10;
  const secondaryBandScore = (secondary.targetBand || 0) + (secondary.levelHistory?.length || 0) * 10;
  const bandSource = primaryBandScore >= secondaryBandScore ? primary : secondary;
  const resolvedOwnerUid = primary.ownerUid || secondary.ownerUid;

  return {
    ...secondary,
    ...primary,
    ...resolvedAccess,
    ...(resolvedOwnerUid ? { ownerUid: resolvedOwnerUid } : {}),
    currentBand: bandSource.currentBand,
    targetBand: bandSource.targetBand,
    activeTopicId,
    createdAt: earliestCreated,
    lastActiveAt: latestActive,
    topicProgress: mergedTopicProgress,
    ...(mergedLevelHistory ? { levelHistory: mergedLevelHistory } : {}),
  };
}

export function repairLearnerConsistency(
  learner: LearnerProfile,
  allTopics: IELTSTopic[]
): { learner: LearnerProfile; repaired: boolean } {
  if (learner.isDemo || allTopics.length === 0) {
    return { learner, repaired: false };
  }

  let repaired = false;
  const visible = getTopicsVisibleForLearner(allTopics, learner.targetBand);
  const required = getRequiredTopicsForLevel(allTopics, learner.targetBand);
  const nextTopicProgress: Record<string, TopicProgress> = {
    ...(learner.topicProgress || {}),
  };

  let nextActiveTopicId = learner.activeTopicId;
  const activeIsVisible = visible.some((t) => t.id === nextActiveTopicId);
  const currentActiveProg = nextActiveTopicId ? nextTopicProgress[nextActiveTopicId] : undefined;

  if (!activeIsVisible && getTopicProgressWeight(currentActiveProg) === 0) {
    const fallbackTopic = required[0] || visible[0] || allTopics[0];
    if (fallbackTopic) {
      if (currentActiveProg && nextActiveTopicId !== fallbackTopic.id) {
        delete nextTopicProgress[nextActiveTopicId];
      }
      nextActiveTopicId = fallbackTopic.id;
      if (!nextTopicProgress[nextActiveTopicId]) {
        nextTopicProgress[nextActiveTopicId] = {
          topicId: nextActiveTopicId,
          selectedApproachId: fallbackTopic.approaches[0]?.id || '',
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
      repaired = true;
    }
  } else if (nextActiveTopicId && !nextTopicProgress[nextActiveTopicId]) {
    const matchedTopic =
      allTopics.find((t) => t.id === nextActiveTopicId) || required[0] || allTopics[0];
    if (matchedTopic) {
      nextActiveTopicId = matchedTopic.id;
      nextTopicProgress[nextActiveTopicId] = {
        topicId: nextActiveTopicId,
        selectedApproachId: matchedTopic.approaches[0]?.id || '',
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
      repaired = true;
    }
  }

  for (const [tid, prog] of Object.entries(nextTopicProgress)) {
    if (!prog) continue;
    const topicObj = allTopics.find((t) => t.id === tid);
    let updatedProg = prog;
    let progChanged = false;

    if (
      topicObj &&
      topicObj.approaches.length > 0 &&
      (!updatedProg.selectedApproachId ||
        !topicObj.approaches.some((a) => a.id === updatedProg.selectedApproachId))
    ) {
      updatedProg = {
        ...updatedProg,
        selectedApproachId: topicObj.approaches[0].id,
      };
      progChanged = true;
    }

    const resetMs = parseIsoMs(updatedProg.progressResetAt);
    const activeMs = parseIsoMs(learner.lastActiveAt);
    const skipEvalAutoHeal = resetMs > 0 && resetMs >= activeMs;

    if (!skipEvalAutoHeal) {
      let healedStage = updatedProg.unlockedStage || '00A';
      if (updatedProg.stage00ACompleted && getStageRank(healedStage) < getStageRank('00B')) {
        healedStage = '00B';
      }
      if (updatedProg.stage00B?.quizPassed100 && getStageRank(healedStage) < getStageRank('01')) {
        healedStage = '01';
      }
      if (updatedProg.evaluations?.['06']?.passed) {
        healedStage = maxStageId(healedStage, '08');
      } else {
        for (let i = WRITING_STAGES.length - 1; i >= 0; i--) {
          const st = WRITING_STAGES[i];
          if (updatedProg.evaluations?.[st]?.passed) {
            const nextIdx = Math.min(STAGE_ORDER.length - 1, getStageRank(st) + 1);
            healedStage = maxStageId(healedStage, STAGE_ORDER[nextIdx]);
            break;
          }
        }
      }
      if (healedStage !== updatedProg.unlockedStage) {
        updatedProg = { ...updatedProg, unlockedStage: healedStage };
        progChanged = true;
      }

      const stageRank = getStageRank(updatedProg.unlockedStage);
      if (stageRank >= 1 && !updatedProg.stage00ACompleted) {
        updatedProg = { ...updatedProg, stage00ACompleted: true };
        progChanged = true;
      }
      if (stageRank >= getStageRank('01') && !updatedProg.stage00B?.quizPassed100) {
        updatedProg = {
          ...updatedProg,
          stage00B: {
            ...updatedProg.stage00B,
            copiedToNotebook: true,
            flashcardsCompleted: true,
            quizPassed100: true,
            unmasteredIds: [],
          },
        };
        progChanged = true;
      }
    }

    if (progChanged) {
      nextTopicProgress[tid] = updatedProg;
      repaired = true;
    }
  }

  if (!repaired) {
    return { learner, repaired: false };
  }
  return {
    learner: {
      ...learner,
      activeTopicId: nextActiveTopicId,
      topicProgress: nextTopicProgress,
    },
    repaired: true,
  };
}

export function applyTeacherStageUpdate(
  learner: LearnerProfile,
  targetStage: StageId,
  topicId?: string,
  allTopics: IELTSTopic[] = []
): LearnerProfile {
  const nowIso = new Date().toISOString();
  const tId = (topicId && topicId.trim()) || learner.activeTopicId;
  const topicObj = allTopics.find((t) => t.id === tId);
  const clonedProgress: Record<string, TopicProgress> = structuredClone(
    learner.topicProgress || {}
  );

  const existingProg: TopicProgress = clonedProgress[tId] || {
    topicId: tId,
    selectedApproachId: topicObj?.approaches[0]?.id || '',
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

  if (
    topicObj &&
    topicObj.approaches.length > 0 &&
    (!existingProg.selectedApproachId ||
      !topicObj.approaches.some((a) => a.id === existingProg.selectedApproachId))
  ) {
    existingProg.selectedApproachId = topicObj.approaches[0].id;
  }

  const rank = getStageRank(targetStage);
  existingProg.unlockedStage = targetStage;
  existingProg.progressResetAt = nowIso;

  if (targetStage === '00A') {
    existingProg.stage00ACompleted = false;
  } else {
    existingProg.stage00ACompleted = true;
    if (rank >= getStageRank('01')) {
      existingProg.stage00B = {
        ...existingProg.stage00B,
        copiedToNotebook: true,
        flashcardsCompleted: true,
        quizPassed100: true,
        unmasteredIds: [],
      };
    }

    // Preserve all existing evaluations & drafts; only fill missing passed markers strictly prior to targetStage
    const targetBand = normalizeIeltsBand(learner.targetBand || 6.5);
    const syncBand = targetBand >= 6.0 ? Math.max(6.0, targetBand) : targetBand;
    const nextEvaluations = { ...(existingProg.evaluations || {}) };
    const nextHistory = [...(existingProg.evaluationHistory || [])];

    WRITING_STAGES.forEach((st) => {
      if (getStageRank(st) < rank && !nextEvaluations[st]?.passed) {
        const draftText = existingProg.drafts?.[st]?.trim() || '';
        const synthEval: StageEvaluation = {
          stageId: st,
          submittedAt: nowIso,
          learnerText:
            draftText || `[Đồng bộ tiến độ bởi Giáo viên] Đã hoàn thành Giai đoạn ${st}.`,
          wordCount: draftText ? draftText.split(/\s+/).filter(Boolean).length : 0,
          scores: {
            tr: syncBand,
            cc: syncBand,
            lr: syncBand,
            gra: syncBand,
            overallBand: syncBand,
          },
          passed: true,
          peelLogicScore: {
            pointClear: true,
            abcChainScore: 8,
            exampleRelevant: true,
            linkStrong: true,
            logicCommentVi: 'Đồng bộ tiến độ bởi Giáo viên',
          },
          summaryVi: `Đạt Band ${syncBand.toFixed(1)} (cập nhật giữ nguyên tiến độ bởi Giáo viên).`,
          criteriaFeedback: { trVi: '', ccVi: '', lrVi: '', graVi: '' },
          errors: [],
          modelUpgradeEn: '',
        };
        nextEvaluations[st] = synthEval;
        if (!nextHistory.some((h) => h.stageId === st && h.passed)) {
          nextHistory.push(synthEval);
        }
      }
    });

    existingProg.evaluations = nextEvaluations;
    existingProg.evaluationHistory = nextHistory;
  }

  clonedProgress[tId] = existingProg;

  return {
    ...learner,
    activeTopicId: tId,
    topicProgress: clonedProgress,
    lastActiveAt: nowIso,
  };
}
