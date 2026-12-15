import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { BUILTIN_TOPICS } from '../data/topics';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AdminAccessAction,
  BandLevelRecord,
  IELTSTopic,
  LearnerAccessStatus,
  LearnerProfile,
  StageId,
  TopicProgress,
} from '../types';
import {
  applyAdminAccessAction,
  type AdminAccessMutationOptions,
} from './accessControl';
import {
  evaluateAllTopicsBandMastery,
  getBandTierProfile,
  getMaxAllowedTargetBand,
  getRequiredTopicsForLevel,
  normalizeIeltsBand,
} from './bandRules';
import {
  applyTeacherStageUpdate,
  mergeTopicProgress,
  repairLearnerConsistency,
} from './progressMerge';

const LEARNERS_COLLECTION = 'learners';
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;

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

/**
 * Recursively removes undefined keys/values so Firestore never rejects writes
 * and keeps all nested structures as clean native Maps and Lists.
 */
function sanitizeForFirestore<T>(value: T): T {
  if (value === null || value === undefined) {
    return value;
  }
  if (value instanceof Timestamp) {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = sanitizeForFirestore(v);
      }
    }
    return out as T;
  }
  return value;
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function normalizeValidId(id: string, fallback = 'topic-ai-automation'): string {
  const clean = id.trim().slice(0, 128);
  return ID_REGEX.test(clean) ? clean : fallback;
}

function docToLearnerProfile(docId: string, raw: Record<string, unknown>): LearnerProfile {
  const createdVal = raw.createdAt;
  const createdAt =
    createdVal instanceof Timestamp
      ? createdVal.toDate().toISOString()
      : typeof createdVal === 'string'
        ? createdVal
        : new Date().toISOString();

  const lastActiveVal = raw.lastActiveAt;
  const lastActiveAt =
    typeof lastActiveVal === 'string' && lastActiveVal.length >= 10
      ? lastActiveVal
      : new Date().toISOString();

  const validStatuses: LearnerAccessStatus[] = ['active', 'pending', 'expired', 'locked'];
  const rawStatus =
    typeof raw.accessStatus === 'string'
      ? raw.accessStatus.trim().toLowerCase()
      : typeof raw.status === 'string'
        ? raw.status.trim().toLowerCase()
        : '';
  const accessStatus: LearnerAccessStatus =
    !rawStatus || rawStatus === 'approved'
      ? 'active'
      : validStatuses.includes(rawStatus as LearnerAccessStatus)
        ? (rawStatus as LearnerAccessStatus)
        : 'active';

  return {
    id: typeof raw.id === 'string' ? raw.id : docId,
    ownerUid: typeof raw.ownerUid === 'string' ? raw.ownerUid : docId,
    fullName: typeof raw.fullName === 'string' ? raw.fullName : '',
    email: typeof raw.email === 'string' ? raw.email : '',
    dob: typeof raw.dob === 'string' ? raw.dob : '',
    currentBand: typeof raw.currentBand === 'number' ? raw.currentBand : 5.5,
    targetBand: typeof raw.targetBand === 'number' ? raw.targetBand : 6.5,
    isDemo: Boolean(raw.isDemo),
    accessStatus,
    expiresAt: typeof raw.expiresAt === 'string' ? raw.expiresAt : '',
    grantedMonths: typeof raw.grantedMonths === 'number' ? raw.grantedMonths : 0,
    accessUpdatedAt: typeof raw.accessUpdatedAt === 'string' ? raw.accessUpdatedAt : undefined,
    createdAt,
    lastActiveAt,
    activeTopicId: typeof raw.activeTopicId === 'string' ? raw.activeTopicId : BUILTIN_TOPICS[0].id,
    topicProgress: (raw.topicProgress as Record<string, TopicProgress>) || {},
    levelHistory: Array.isArray(raw.levelHistory)
      ? (raw.levelHistory as BandLevelRecord[])
      : undefined,
  };
}

export async function fetchFirestoreLearner(uid: string): Promise<LearnerProfile | null> {
  const docPath = `${LEARNERS_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, LEARNERS_COLLECTION, uid));
    if (!snap.exists()) return null;
    return docToLearnerProfile(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function upsertFirestoreLearnerOnLogin(
  user: User,
  payload: {
    fullName: string;
    email: string;
    dob: string;
    currentBand: number;
    targetBand: number;
    clientSnapshot?: Partial<LearnerProfile>;
  }
): Promise<{ learner: LearnerProfile; action: 'register' | 'login' }> {
  const uid = user.uid;
  const docPath = `${LEARNERS_COLLECTION}/${uid}`;
  const cleanName = clampString(payload.fullName || user.displayName || 'Học viên', 120);
  const cleanEmail = clampString((payload.email || user.email || '').toLowerCase(), 180);
  const cleanDob = clampString(payload.dob || '2000-01-01', 20);
  const cleanCurrentBand = Math.min(8.5, Math.max(3.5, normalizeIeltsBand(payload.currentBand || 5.5)));
  const maxAllowedTarget = getMaxAllowedTargetBand(cleanCurrentBand);
  const parsedTarget = Math.min(
    9.0,
    Math.max(4.0, normalizeIeltsBand(payload.targetBand || Math.min(9.0, cleanCurrentBand + 1.0)))
  );

  if (!cleanName || !cleanEmail || !cleanDob) {
    throw new Error('Vui lòng nhập đầy đủ Họ tên, Gmail và Ngày sinh.');
  }
  if (parsedTarget <= cleanCurrentBand || parsedTarget > maxAllowedTarget) {
    throw new Error(
      `Từ Band hiện tại ${cleanCurrentBand.toFixed(1)}, bạn chỉ được đặt Band mục tiêu từ ${(cleanCurrentBand + 0.5).toFixed(1)} đến tối đa ${maxAllowedTarget.toFixed(1)}.`
    );
  }

  let existingSnap;
  try {
    existingSnap = await getDoc(doc(db, LEARNERS_COLLECTION, uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  const nowIso = new Date().toISOString();

  if (existingSnap.exists()) {
    const existing = docToLearnerProfile(
      existingSnap.id,
      existingSnap.data() as Record<string, unknown>
    );
    const existingCurrent = normalizeIeltsBand(existing.currentBand);
    const existingTarget = normalizeIeltsBand(existing.targetBand);
    const wantsHigherOrDifferentLevel =
      cleanCurrentBand > existingCurrent ||
      parsedTarget > existingTarget ||
      getBandTierProfile(parsedTarget).tierKey !== getBandTierProfile(existingTarget).tierKey;

    if (wantsHigherOrDifferentLevel) {
      const requiredTopics = getRequiredTopicsForLevel(BUILTIN_TOPICS, existingTarget);
      const mastery = evaluateAllTopicsBandMastery(existing, requiredTopics);
      const hasPassedStage08 = Object.values(existing.topicProgress || {}).some((p) =>
        Boolean(p?.stage08Review?.passed90)
      );
      if (!mastery.allTypesMetBand || !hasPassedStage08) {
        throw new Error(
          `Không thể chuyển level cho hồ sơ ${existing.email}: bạn mới đạt ${mastery.completedCount}/${mastery.totalCount} dạng bài ở mốc Band ${existingCurrent.toFixed(1)} → ${existingTarget.toFixed(1)}. Phải làm đủ các dạng và đạt yêu cầu mới được chuyển level.`
        );
      }
    }

    const mergedTopicProgress: Record<string, TopicProgress> = {
      ...(existing.topicProgress || {}),
    };
    if (payload.clientSnapshot?.topicProgress) {
      Object.entries(payload.clientSnapshot.topicProgress).forEach(([tId, cProg]) => {
        const merged = mergeTopicProgress(
          mergedTopicProgress[tId],
          cProg,
          existing.lastActiveAt,
          payload.clientSnapshot?.lastActiveAt
        );
        if (merged) {
          mergedTopicProgress[tId] = merged;
        }
      });
    }

    const baseUpdated: LearnerProfile = {
      ...existing,
      fullName: cleanName,
      dob: cleanDob,
      activeTopicId: existing.activeTopicId || payload.clientSnapshot?.activeTopicId || BUILTIN_TOPICS[0].id,
      topicProgress: mergedTopicProgress,
      lastActiveAt: nowIso,
    };
    const repairedExisting = repairLearnerConsistency(baseUpdated, BUILTIN_TOPICS).learner;
    const resolvedActiveTopicId = normalizeValidId(repairedExisting.activeTopicId);

    const updatePayload = sanitizeForFirestore({
      fullName: cleanName,
      dob: cleanDob,
      currentBand: repairedExisting.currentBand,
      targetBand: repairedExisting.targetBand,
      activeTopicId: resolvedActiveTopicId,
      topicProgress: repairedExisting.topicProgress,
      ...(repairedExisting.levelHistory ? { levelHistory: repairedExisting.levelHistory.slice(-20) } : {}),
      lastActiveAt: nowIso,
      updatedAt: serverTimestamp(),
    });

    try {
      await updateDoc(doc(db, LEARNERS_COLLECTION, uid), updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }

    return {
      action: 'login',
      learner: {
        ...repairedExisting,
        activeTopicId: resolvedActiveTopicId,
      },
    };
  }

  const firstTopic = getRequiredTopicsForLevel(BUILTIN_TOPICS, parsedTarget)[0] || BUILTIN_TOPICS[0];
  let initialTopicProgress: Record<string, TopicProgress> = {
    [firstTopic.id]: createInitialTopicProgress(
      firstTopic.id,
      firstTopic.approaches[0]?.id || ''
    ),
  };
  let initialActiveTopicId = firstTopic.id;

  if (payload.clientSnapshot?.topicProgress) {
    Object.entries(payload.clientSnapshot.topicProgress).forEach(([tId, cProg]) => {
      const merged = mergeTopicProgress(
        initialTopicProgress[tId],
        cProg,
        nowIso,
        payload.clientSnapshot?.lastActiveAt
      );
      if (merged) {
        initialTopicProgress[tId] = merged;
      }
    });
    if (payload.clientSnapshot.activeTopicId) {
      initialActiveTopicId = payload.clientSnapshot.activeTopicId;
    }
  }

  const repairedInitial = repairLearnerConsistency(
    {
      id: uid,
      ownerUid: uid,
      fullName: cleanName,
      email: cleanEmail,
      dob: cleanDob,
      currentBand: cleanCurrentBand,
      targetBand: parsedTarget,
      isDemo: false,
      accessStatus: 'pending',
      expiresAt: '',
      grantedMonths: 0,
      createdAt: nowIso,
      lastActiveAt: nowIso,
      activeTopicId: initialActiveTopicId,
      topicProgress: initialTopicProgress,
    },
    BUILTIN_TOPICS
  ).learner;

  initialActiveTopicId = normalizeValidId(repairedInitial.activeTopicId);
  initialTopicProgress = repairedInitial.topicProgress;

  const createPayload = sanitizeForFirestore({
    id: uid,
    ownerUid: uid,
    fullName: cleanName,
    email: cleanEmail,
    dob: cleanDob,
    currentBand: cleanCurrentBand,
    targetBand: parsedTarget,
    isDemo: false,
    accessStatus: 'pending' as LearnerAccessStatus,
    expiresAt: '',
    grantedMonths: 0,
    activeTopicId: initialActiveTopicId,
    topicProgress: initialTopicProgress,
    lastActiveAt: nowIso,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, LEARNERS_COLLECTION, uid), createPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }

  return {
    action: 'register',
    learner: {
      ...repairedInitial,
      activeTopicId: initialActiveTopicId,
      topicProgress: initialTopicProgress,
    },
  };
}

export async function syncFirestoreLearner(
  uid: string,
  activeTopicId: string,
  topicProgress: Record<string, TopicProgress>
): Promise<void> {
  const docPath = `${LEARNERS_COLLECTION}/${uid}`;
  const nowIso = new Date().toISOString();
  const payload = sanitizeForFirestore({
    activeTopicId: normalizeValidId(activeTopicId),
    topicProgress,
    lastActiveAt: nowIso,
    updatedAt: serverTimestamp(),
  });
  try {
    await updateDoc(doc(db, LEARNERS_COLLECTION, uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function promoteFirestoreLearnerBand(
  learner: LearnerProfile,
  decision: 'stay' | 'level_up',
  newTargetBand?: number,
  scorePercent?: number
): Promise<LearnerProfile> {
  const uid = learner.ownerUid || learner.id;
  const docPath = `${LEARNERS_COLLECTION}/${uid}`;
  const nowIso = new Date().toISOString();
  const clonedProgress: Record<string, TopicProgress> = structuredClone(
    learner.topicProgress || {}
  );
  const activeProg = clonedProgress[learner.activeTopicId];

  if (decision === 'stay') {
    if (activeProg) {
      activeProg.stage08Review = {
        completedAt: nowIso,
        lastScorePercent: Number(scorePercent) || activeProg.stage08Review?.lastScorePercent || 100,
        passed90: true,
        attempts: (activeProg.stage08Review?.attempts || 0) + 1,
        decision: 'stay',
      };
    }

    try {
      await updateDoc(
        doc(db, LEARNERS_COLLECTION, uid),
        sanitizeForFirestore({
          activeTopicId: normalizeValidId(learner.activeTopicId),
          topicProgress: clonedProgress,
          lastActiveAt: nowIso,
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }

    return {
      ...learner,
      topicProgress: clonedProgress,
      lastActiveAt: nowIso,
    };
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
    completedAt: nowIso,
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

  const nextHistory = [...(learner.levelHistory || []), levelRecord].slice(-20);

  if (activeProg) {
    activeProg.stage08Review = {
      completedAt: nowIso,
      lastScorePercent:
        Number(scorePercent) || activeProg.stage08Review?.lastScorePercent || 94,
      passed90: true,
      attempts: Math.max(1, activeProg.stage08Review?.attempts || 1),
      decision: 'level_up',
      promotedToBand: requestedTarget,
    };
  }

  if (prevTierKey === nextTierKey) {
    nextLevelTopics.forEach((tTopic) => {
      clonedProgress[tTopic.id] = createInitialTopicProgress(
        tTopic.id,
        tTopic.approaches[0]?.id || '',
        nowIso
      );
    });
  } else {
    nextLevelTopics.forEach((tTopic) => {
      if (!clonedProgress[tTopic.id]) {
        clonedProgress[tTopic.id] = createInitialTopicProgress(
          tTopic.id,
          tTopic.approaches[0]?.id || ''
        );
      }
    });
  }

  const nextActiveTopicId = normalizeValidId(nextLevelTopics[0]?.id || learner.activeTopicId);

  const updatePayload = sanitizeForFirestore({
    fullName: clampString(learner.fullName, 120),
    dob: clampString(learner.dob, 20),
    currentBand: achievedBand,
    targetBand: requestedTarget,
    activeTopicId: nextActiveTopicId,
    topicProgress: clonedProgress,
    levelHistory: nextHistory,
    lastActiveAt: nowIso,
    updatedAt: serverTimestamp(),
  });

  try {
    await updateDoc(doc(db, LEARNERS_COLLECTION, uid), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }

  return {
    ...learner,
    currentBand: achievedBand,
    targetBand: requestedTarget,
    activeTopicId: nextActiveTopicId,
    topicProgress: clonedProgress,
    levelHistory: nextHistory,
    lastActiveAt: nowIso,
  };
}

export function subscribeAllFirestoreLearners(
  onUpdate: (learners: LearnerProfile[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const q = query(collection(db, LEARNERS_COLLECTION), orderBy('lastActiveAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) =>
        docToLearnerProfile(d.id, d.data() as Record<string, unknown>)
      );
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, LEARNERS_COLLECTION);
      } catch (wrapped) {
        onError?.(wrapped);
      }
    }
  );
}

export async function deleteFirestoreLearner(learnerId: string): Promise<void> {
  const docPath = `${LEARNERS_COLLECTION}/${learnerId}`;
  try {
    await deleteDoc(doc(db, LEARNERS_COLLECTION, learnerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function resetFirestoreLearnerStage(
  learner: LearnerProfile,
  targetStage: StageId,
  topicId?: string,
  allTopics: IELTSTopic[] = BUILTIN_TOPICS
): Promise<LearnerProfile> {
  const uid = learner.ownerUid || learner.id;
  const docPath = `${LEARNERS_COLLECTION}/${uid}`;
  const updated = applyTeacherStageUpdate(
    learner,
    targetStage,
    topicId,
    allTopics.length > 0 ? allTopics : BUILTIN_TOPICS
  );

  try {
    await updateDoc(
      doc(db, LEARNERS_COLLECTION, uid),
      sanitizeForFirestore({
        activeTopicId: normalizeValidId(updated.activeTopicId),
        topicProgress: updated.topicProgress,
        lastActiveAt: updated.lastActiveAt,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }

  return updated;
}

export async function syncFirestoreLearnerProgressAsAdmin(
  learner: LearnerProfile
): Promise<void> {
  const uid = learner.ownerUid || learner.id;
  const docPath = `${LEARNERS_COLLECTION}/${uid}`;
  const safeCurrent = Math.min(8.5, Math.max(3.5, normalizeIeltsBand(learner.currentBand || 5.5)));
  const safeTarget = Math.min(
    9.0,
    Math.max(safeCurrent + 0.5, normalizeIeltsBand(learner.targetBand || safeCurrent + 1.0))
  );
  const nowIso =
    learner.lastActiveAt && learner.lastActiveAt.length >= 10
      ? learner.lastActiveAt
      : new Date().toISOString();
  const payload = sanitizeForFirestore({
    currentBand: safeCurrent,
    targetBand: safeTarget,
    activeTopicId: normalizeValidId(learner.activeTopicId),
    topicProgress: learner.topicProgress || {},
    ...(Array.isArray(learner.levelHistory)
      ? { levelHistory: learner.levelHistory.slice(-20) }
      : {}),
    lastActiveAt: nowIso,
    updatedAt: serverTimestamp(),
  });
  try {
    await updateDoc(doc(db, LEARNERS_COLLECTION, uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export function subscribeFirestoreLearner(
  uid: string,
  onUpdate: (learner: LearnerProfile) => void,
  onDeleted: () => void,
  onError?: (err: unknown) => void
): () => void {
  const docPath = `${LEARNERS_COLLECTION}/${uid}`;
  return onSnapshot(
    doc(db, LEARNERS_COLLECTION, uid),
    (snapshot) => {
      if (!snapshot.exists()) {
        onDeleted();
        return;
      }
      onUpdate(docToLearnerProfile(snapshot.id, snapshot.data() as Record<string, unknown>));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, docPath);
      } catch (wrapped) {
        onError?.(wrapped);
      }
    }
  );
}

export async function updateFirestoreLearnerAccess(
  learner: LearnerProfile,
  action: AdminAccessAction,
  monthsOrOptions?: number | AdminAccessMutationOptions
): Promise<LearnerProfile> {
  const uid = learner.ownerUid || learner.id;
  const docPath = `${LEARNERS_COLLECTION}/${uid}`;
  const options: AdminAccessMutationOptions =
    typeof monthsOrOptions === 'number' ? { months: monthsOrOptions } : monthsOrOptions || {};

  const {
    accessStatus: nextStatus,
    expiresAt: nextExpiresAt,
    grantedMonths: nextGrantedMonths,
    accessUpdatedAt: nowIso,
  } = applyAdminAccessAction(learner, action, options);

  try {
    await updateDoc(
      doc(db, LEARNERS_COLLECTION, uid),
      sanitizeForFirestore({
        accessStatus: nextStatus,
        expiresAt: nextExpiresAt,
        grantedMonths: nextGrantedMonths,
        accessUpdatedAt: nowIso,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }

  return {
    ...learner,
    accessStatus: nextStatus,
    expiresAt: nextExpiresAt,
    grantedMonths: nextGrantedMonths,
    accessUpdatedAt: nowIso,
  };
}

