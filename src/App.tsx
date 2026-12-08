import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { AccessGateScreen } from './components/AccessGateScreen';
import { Header } from './components/Header';
import { OnboardingSection } from './components/OnboardingSection';
import { OwnerPortal } from './components/OwnerPortal';
import { OwnerPortalModal } from './components/OwnerPortalModal';
import { Stage00A } from './components/Stage00A';
import { Stage00B } from './components/Stage00B';
import { Stage07ReportView } from './components/Stage07ReportView';
import { Stage08ReviewChallenge } from './components/Stage08ReviewChallenge';
import { STAGE_SEQUENCE, StageStepper } from './components/StageStepper';
import { WritingStage } from './components/WritingStage';
import { BUILTIN_TOPICS } from './data/topics';
import { auth, googleProvider, OWNER_FIREBASE_EMAIL } from './firebase';
import { computeEffectiveAccessStatus } from './utils/accessControl';
import {
  getRequiredTopicsForLevel,
  getTopicForTargetBand,
  getTopicsVisibleForLearner,
} from './utils/bandRules';
import {
  fetchFirestoreLearner,
  promoteFirestoreLearnerBand,
  subscribeFirestoreLearner,
  syncFirestoreLearner,
  upsertFirestoreLearnerOnLogin,
} from './utils/firestoreSync';
import { isApiUnavailableError, parseJsonResponse, runAiJob } from './utils/safeFetch';
import {
  checkLearnerAccessRemote,
  getBasicProgressSignature,
  pushLearnerSummaryToSheet,
} from './utils/sheetSync';
import {
  isLocalOwnerToken,
  localCheckLearnerAccessStatus,
  localDeleteLearner,
  localLoginLearner,
  localPromoteBand,
  localSyncLearner,
  localUpsertLearnerSnapshot,
} from './utils/localLearnerStore';
import type {
  IELTSTopic,
  LearnerProfile,
  OwnerSessionInfo,
  Stage00BProgress,
  Stage06Brainstorm,
  Stage07Report,
  StageEvaluation,
  StageId,
  TopicProgress,
  WritingStageId,
} from './types';

const ACTIVE_LEARNER_STORAGE_KEY = 't2_active_learner_id';

function createDefaultProgress(topic: IELTSTopic): TopicProgress {
  return {
    topicId: topic.id,
    selectedApproachId: topic.approaches[0]?.id || '',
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

function getNextStage(stage: StageId): StageId {
  const order: StageId[] = ['00A', '00B', '01', '02', '03', '04', '05', '06', '07', '08'];
  const idx = order.indexOf(stage);
  return idx >= 0 && idx < order.length - 1 ? order[idx + 1] : '08';
}

function maxStage(a: StageId, b: StageId): StageId {
  const order: StageId[] = ['00A', '00B', '01', '02', '03', '04', '05', '06', '07', '08'];
  return order.indexOf(a) >= order.indexOf(b) ? a : b;
}

export default function App() {
  const [customTopics, setCustomTopics] = useState<IELTSTopic[]>([]);
  const [learner, setLearner] = useState<LearnerProfile | null>(null);
  const [currentStage, setCurrentStage] = useState<StageId>('00A');
  const [authLoading, setAuthLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('synced');
  const [accessCheckBusy, setAccessCheckBusy] = useState(false);
  const [accessCheckNote, setAccessCheckNote] = useState('');
  const [deletedEvictNotice, setDeletedEvictNotice] = useState('');
  const [nowTickMs, setNowTickMs] = useState(() => Date.now());

  // Owner session held strictly in memory
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerInfo, setOwnerInfo] = useState<OwnerSessionInfo | null>(null);
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [ownerReauthNotice, setOwnerReauthNotice] = useState('');
  const [showOwnerPortal, setShowOwnerPortal] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(auth.currentUser);

  const syncTimeoutRef = useRef<number | null>(null);
  const sheetTimeoutRef = useRef<number | null>(null);
  const lastSheetProgressSigRef = useRef<string>('');
  const learnerRef = useRef<LearnerProfile | null>(learner);
  learnerRef.current = learner;

  const forceLogoutDeletedLearner = useCallback(
    (target?: Pick<LearnerProfile, 'id' | 'email'> | null) => {
      if (syncTimeoutRef.current) {
        window.clearTimeout(syncTimeoutRef.current);
        syncTimeoutRef.current = null;
      }
      if (sheetTimeoutRef.current) {
        window.clearTimeout(sheetTimeoutRef.current);
        sheetTimeoutRef.current = null;
      }
      lastSheetProgressSigRef.current = '';
      localStorage.removeItem(ACTIVE_LEARNER_STORAGE_KEY);
      if (target) {
        localDeleteLearner(target.id, target.email);
      }
      setLearner(null);
      setCurrentStage('00A');
      setAccessCheckNote('');
      setDeletedEvictNotice(
        'Tài khoản học viên của bạn đã bị giáo viên Lê Quốc Thái xóa vĩnh viễn khỏi hệ thống.'
      );
    },
    []
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        const savedId = localStorage.getItem(ACTIVE_LEARNER_STORAGE_KEY);
        if (savedId === user.uid) {
          try {
            const cloudProfile = await fetchFirestoreLearner(user.uid);
            if (cloudProfile) {
              setLearner(cloudProfile);
              const activeProg = cloudProfile.topicProgress[cloudProfile.activeTopicId];
              setCurrentStage(activeProg?.unlockedStage || '00A');
            }
          } catch {
            // ignore transient startup lookup
          }
        }
      }
    });
    return () => unsub();
  }, []);

  const allTopics = useMemo(() => [...BUILTIN_TOPICS, ...customTopics], [customTopics]);

  useEffect(() => {
    (async () => {
      try {
        const topicsRes = await fetch('/api/topics/custom');
        if (topicsRes.ok) {
          try {
            const td = await parseJsonResponse<{ topics?: IELTSTopic[] }>(topicsRes);
            setCustomTopics(td.topics || []);
          } catch {
            // ignore non-JSON static host response
          }
        }

        const savedId = localStorage.getItem(ACTIVE_LEARNER_STORAGE_KEY);
        if (savedId) {
          try {
            const loginRes = await fetch('/api/learners/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ learnerId: savedId }),
            });
            if (loginRes.ok) {
              const ld = await parseJsonResponse<{ learner: LearnerProfile }>(loginRes);
              const restored = ld.learner;
              localUpsertLearnerSnapshot(restored);
              setLearner(restored);
              const activeProg = restored.topicProgress[restored.activeTopicId];
              const initialStage: StageId =
                restored.isDemo && activeProg?.stage07Report
                  ? '07'
                  : activeProg?.unlockedStage || '00A';
              setCurrentStage(initialStage);
            } else if (loginRes.status === 410) {
              forceLogoutDeletedLearner({ id: savedId, email: '' });
            } else if (loginRes.status === 404) {
              // Check if local fallback knows this ID (static host or server restarted)
              try {
                const localAccess = localCheckLearnerAccessStatus(savedId);
                if (localAccess.deleted) {
                  forceLogoutDeletedLearner({ id: savedId, email: '' });
                } else {
                  const restoredLocal = localLoginLearner({ learnerId: savedId });
                  setLearner(restoredLocal);
                  const activeProg = restoredLocal.topicProgress[restoredLocal.activeTopicId];
                  setCurrentStage(
                    restoredLocal.isDemo && activeProg?.stage07Report
                      ? '07'
                      : activeProg?.unlockedStage || '00A'
                  );
                }
              } catch {
                localStorage.removeItem(ACTIVE_LEARNER_STORAGE_KEY);
              }
            } else {
              localStorage.removeItem(ACTIVE_LEARNER_STORAGE_KEY);
            }
          } catch (err) {
            if (isApiUnavailableError(err)) {
              try {
                const localAccess = localCheckLearnerAccessStatus(savedId);
                if (localAccess.deleted) {
                  forceLogoutDeletedLearner({ id: savedId, email: '' });
                } else {
                  const restoredLocal = localLoginLearner({ learnerId: savedId });
                  setLearner(restoredLocal);
                  const activeProg = restoredLocal.topicProgress[restoredLocal.activeTopicId];
                  setCurrentStage(
                    restoredLocal.isDemo && activeProg?.stage07Report
                      ? '07'
                      : activeProg?.unlockedStage || '00A'
                  );
                }
              } catch {
                localStorage.removeItem(ACTIVE_LEARNER_STORAGE_KEY);
              }
            }
          }
        }
      } catch {
        // ignore offline startup error
      }
    })();
  }, [forceLogoutDeletedLearner]);

  const syncLearnerToServer = useCallback(
    (updatedLearner: LearnerProfile) => {
      setSyncStatus('syncing');
      if (syncTimeoutRef.current) {
        window.clearTimeout(syncTimeoutRef.current);
      }
      syncTimeoutRef.current = window.setTimeout(async () => {
        let syncedSomewhere = false;

        if (!updatedLearner.isDemo && auth.currentUser && updatedLearner.id === auth.currentUser.uid) {
          try {
            await syncFirestoreLearner(
              auth.currentUser.uid,
              updatedLearner.activeTopicId,
              updatedLearner.topicProgress
            );
            syncedSomewhere = true;
          } catch (fbErr) {
            console.warn('[Firestore Sync]', fbErr);
          }
        }

        try {
          const res = await fetch(`/api/learners/${updatedLearner.id}/sync`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              activeTopicId: updatedLearner.activeTopicId,
              topicProgress: updatedLearner.topicProgress,
            }),
          });
          if (res.status === 410) {
            forceLogoutDeletedLearner(updatedLearner);
            return;
          }
          if (res.ok) {
            await parseJsonResponse(res);
            syncedSomewhere = true;
          } else {
            localSyncLearner(
              updatedLearner.id,
              updatedLearner.activeTopicId,
              updatedLearner.topicProgress
            );
            syncedSomewhere = true;
          }
        } catch (err) {
          if (isApiUnavailableError(err)) {
            localSyncLearner(
              updatedLearner.id,
              updatedLearner.activeTopicId,
              updatedLearner.topicProgress
            );
            syncedSomewhere = true;
          }
        }

        setSyncStatus(syncedSomewhere ? 'synced' : 'error');
      }, 350);

      // Push basic progress milestones (topic, unlocked stage, 00B quiz 100%, graded bands) to Google Sheet
      const nextSig = getBasicProgressSignature(updatedLearner);
      if (!updatedLearner.isDemo && nextSig !== lastSheetProgressSigRef.current) {
        if (sheetTimeoutRef.current) {
          window.clearTimeout(sheetTimeoutRef.current);
        }
        sheetTimeoutRef.current = window.setTimeout(() => {
          lastSheetProgressSigRef.current = nextSig;
          void pushLearnerSummaryToSheet(
            { ...updatedLearner, lastActiveAt: new Date().toISOString() },
            'progress',
            allTopics
          );
        }, 1500);
      }
    },
    [allTopics, forceLogoutDeletedLearner]
  );

  const checkCurrentLearnerAccess = useCallback(
    async (manual = false) => {
      const current = learnerRef.current;
      if (!current || current.isDemo) return;
      if (manual) {
        setAccessCheckBusy(true);
        setAccessCheckNote('');
      }
      const nowMs = Date.now();
      setNowTickMs(nowMs);

      try {
        const localStatus = localCheckLearnerAccessStatus(current.id, current.email);
        if (localStatus.deleted) {
          forceLogoutDeletedLearner(current);
          return;
        }

        const remote = await checkLearnerAccessRemote(current.id, current.email);
        if (remote.checked && remote.deleted) {
          forceLogoutDeletedLearner(current);
          return;
        }

        const resolvedStatus =
          remote.checked && remote.found && remote.accessStatus
            ? remote.accessStatus
            : localStatus.accessStatus || computeEffectiveAccessStatus(current, nowMs);
        const resolvedExpires =
          remote.checked && remote.found && remote.expiresAt !== undefined
            ? remote.expiresAt
            : localStatus.expiresAt ?? current.expiresAt ?? '';
        const resolvedMonths =
          remote.checked && remote.found && remote.grantedMonths !== undefined
            ? remote.grantedMonths
            : localStatus.grantedMonths ?? current.grantedMonths ?? 0;

        const eff = computeEffectiveAccessStatus(
          {
            isDemo: false,
            accessStatus: resolvedStatus,
            expiresAt: resolvedExpires,
          },
          nowMs
        );

        setLearner((prev) => {
          if (!prev || prev.id !== current.id) return prev;
          if (
            prev.accessStatus === eff &&
            (prev.expiresAt || '') === (resolvedExpires || '') &&
            (prev.grantedMonths || 0) === resolvedMonths
          ) {
            return prev;
          }
          const updated: LearnerProfile = {
            ...prev,
            accessStatus: eff,
            expiresAt: resolvedExpires,
            grantedMonths: resolvedMonths,
          };
          localUpsertLearnerSnapshot(updated);
          return updated;
        });

        if (manual) {
          if (eff === 'active') {
            setAccessCheckNote('');
          } else if (eff === 'pending') {
            setAccessCheckNote(
              'Đã kiểm tra: Hồ sơ của bạn vẫn đang chờ giáo viên Lê Quốc Thái xác nhận kích hoạt.'
            );
          } else if (eff === 'expired') {
            setAccessCheckNote(
              'Đã kiểm tra: Gói quyền truy cập đã hết hạn. Vui lòng liên hệ giáo viên Lê Quốc Thái để gia hạn thêm.'
            );
          } else {
            setAccessCheckNote(
              'Đã kiểm tra: Tài khoản hiện đang tạm khóa bởi giáo viên.'
            );
          }
        }
      } finally {
        if (manual) {
          setAccessCheckBusy(false);
        }
      }
    },
    [forceLogoutDeletedLearner]
  );

  useEffect(() => {
    if (!learner || learner.isDemo) return;
    void checkCurrentLearnerAccess(false);

    const intervalId = window.setInterval(() => {
      setNowTickMs(Date.now());
      void checkCurrentLearnerAccess(false);
    }, 10000);

    const handleVisibleOrFocus = () => {
      if (document.visibilityState === 'visible') {
        setNowTickMs(Date.now());
        void checkCurrentLearnerAccess(false);
      }
    };
    window.addEventListener('focus', handleVisibleOrFocus);
    document.addEventListener('visibilitychange', handleVisibleOrFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibleOrFocus);
      document.removeEventListener('visibilitychange', handleVisibleOrFocus);
    };
  }, [learner?.id, learner?.isDemo, checkCurrentLearnerAccess]);

  useEffect(() => {
    if (!learner || learner.isDemo || !firebaseUser || learner.id !== firebaseUser.uid) {
      return;
    }
    const unsub = subscribeFirestoreLearner(
      firebaseUser.uid,
      (cloudUpdated) => {
        setLearner((prev) => {
          if (!prev || prev.id !== cloudUpdated.id) return prev;
          if (
            prev.accessStatus === cloudUpdated.accessStatus &&
            (prev.expiresAt || '') === (cloudUpdated.expiresAt || '') &&
            (prev.grantedMonths || 0) === (cloudUpdated.grantedMonths || 0)
          ) {
            return prev;
          }
          localUpsertLearnerSnapshot(cloudUpdated);
          return {
            ...prev,
            accessStatus: cloudUpdated.accessStatus,
            expiresAt: cloudUpdated.expiresAt,
            grantedMonths: cloudUpdated.grantedMonths,
            accessUpdatedAt: cloudUpdated.accessUpdatedAt,
          };
        });
      },
      () => {
        forceLogoutDeletedLearner(learner);
      }
    );
    return () => unsub();
  }, [learner?.id, learner?.isDemo, firebaseUser?.uid, forceLogoutDeletedLearner]);

  const handleLearnerAuthenticated = (loggedIn: LearnerProfile) => {
    localStorage.setItem(ACTIVE_LEARNER_STORAGE_KEY, loggedIn.id);
    localUpsertLearnerSnapshot(loggedIn);
    lastSheetProgressSigRef.current = getBasicProgressSignature(loggedIn);
    setDeletedEvictNotice('');
    setAccessCheckNote('');
    setNowTickMs(Date.now());
    setLearner(loggedIn);
    const activeProg = loggedIn.topicProgress[loggedIn.activeTopicId];
    const initialStage: StageId =
      loggedIn.isDemo && activeProg?.stage07Report
        ? '07'
        : activeProg?.unlockedStage || '00A';
    setCurrentStage(initialStage);
    setShowOwnerPortal(false);
  };

  const handleConnectOwnerGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const signedEmail = (cred.user.email || '').trim().toLowerCase();
    if (signedEmail !== OWNER_FIREBASE_EMAIL || !cred.user.emailVerified) {
      await signOut(auth).catch(() => {});
      throw new Error(
        `Tài khoản Google (${cred.user.email || 'không xác định'}) không khớp email Chính chủ (${OWNER_FIREBASE_EMAIL}).`
      );
    }
    setFirebaseUser(cred.user);
  };

  const handleLoginSubmit = async (payload: {
    fullName: string;
    email: string;
    dob: string;
    currentBand: number;
    targetBand: number;
  }) => {
    setAuthLoading(true);
    try {
      const fbUser = auth.currentUser;
      if (
        fbUser &&
        fbUser.emailVerified &&
        (fbUser.email || '').trim().toLowerCase() === payload.email.trim().toLowerCase()
      ) {
        const { learner: cloudLearner, action } = await upsertFirestoreLearnerOnLogin(
          fbUser,
          payload
        );
        void fetch('/api/learners/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, skipWebhook: true }),
        }).catch(() => {});

        await pushLearnerSummaryToSheet(cloudLearner, action, allTopics);
        handleLearnerAuthenticated(cloudLearner);
        return;
      }

      const res = await fetch('/api/learners/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, skipWebhook: true }),
      });
      const data = await parseJsonResponse<{ learner?: LearnerProfile; error?: string }>(res);
      if (!res.ok || !data.learner) {
        throw new Error(data.error || 'Đăng nhập thất bại.');
      }
      const isNew =
        Math.abs(
          new Date(data.learner.lastActiveAt).getTime() -
            new Date(data.learner.createdAt).getTime()
        ) < 3000;
      await pushLearnerSummaryToSheet(data.learner, isNew ? 'register' : 'login', allTopics);
      handleLearnerAuthenticated(data.learner);
    } catch (err) {
      if (isApiUnavailableError(err)) {
        const localLearner = localLoginLearner(payload);
        const isNew =
          Math.abs(
            new Date(localLearner.lastActiveAt).getTime() -
              new Date(localLearner.createdAt).getTime()
          ) < 3000;
        await pushLearnerSummaryToSheet(localLearner, isNew ? 'register' : 'login', allTopics);
        handleLearnerAuthenticated(localLearner);
        return;
      }
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogoutLearner = () => {
    if (sheetTimeoutRef.current) {
      window.clearTimeout(sheetTimeoutRef.current);
      sheetTimeoutRef.current = null;
    }
    lastSheetProgressSigRef.current = '';
    localStorage.removeItem(ACTIVE_LEARNER_STORAGE_KEY);
    setLearner(null);
    setCurrentStage('00A');
  };

  const handleOwnerLoginSuccess = (token: string, owner: OwnerSessionInfo) => {
    setOwnerToken(token);
    setOwnerInfo(owner);
    setOwnerReauthNotice('');
    setOwnerModalOpen(false);
    setShowOwnerPortal(true);
  };

  const handleLogoutOwner = async () => {
    if (
      ownerToken &&
      !isLocalOwnerToken(ownerToken) &&
      !ownerToken.startsWith('firebase-owner-')
    ) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${ownerToken}` },
      }).catch(() => {});
    }
    setOwnerToken(null);
    setOwnerInfo(null);
    setOwnerReauthNotice('');
    setShowOwnerPortal(false);
  };

  const visibleTopics = useMemo(
    () => getTopicsVisibleForLearner(allTopics, learner?.targetBand ?? 7.5),
    [allTopics, learner?.targetBand]
  );

  const requiredTopics = useMemo(
    () => getRequiredTopicsForLevel(BUILTIN_TOPICS, learner?.targetBand ?? 7.5),
    [learner?.targetBand]
  );

  const rawActiveTopic = useMemo(() => {
    if (!learner) return visibleTopics[0] || allTopics[0];
    return allTopics.find((t) => t.id === learner.activeTopicId) || visibleTopics[0] || allTopics[0];
  }, [allTopics, visibleTopics, learner]);

  const activeTopic = useMemo(() => {
    const fallbackTarget = learner?.targetBand ?? 7.5;
    const archivedMatch = rawActiveTopic.bandTier
      ? learner?.levelHistory?.find((rec) => rec.tierKey === rawActiveTopic.bandTier)
      : undefined;
    const effectiveBand = archivedMatch ? archivedMatch.toBand : fallbackTarget;
    return getTopicForTargetBand(rawActiveTopic, effectiveBand);
  }, [rawActiveTopic, learner?.targetBand, learner?.levelHistory]);

  const activeProgress = useMemo(() => {
    if (!learner) return createDefaultProgress(activeTopic);
    return learner.topicProgress[activeTopic.id] || createDefaultProgress(activeTopic);
  }, [learner, activeTopic]);

  const selectedApproach = useMemo(() => {
    return (
      activeTopic.approaches.find((a) => a.id === activeProgress.selectedApproachId) ||
      activeTopic.approaches[0]
    );
  }, [activeTopic, activeProgress]);

  const updateActiveProgress = (updater: (prev: TopicProgress) => TopicProgress) => {
    if (!learner) return;
    const prevProg = learner.topicProgress[activeTopic.id] || createDefaultProgress(activeTopic);
    const nextProg = updater(prevProg);
    const updatedLearner: LearnerProfile = {
      ...learner,
      activeTopicId: activeTopic.id,
      topicProgress: {
        ...learner.topicProgress,
        [activeTopic.id]: nextProg,
      },
    };
    setLearner(updatedLearner);
    syncLearnerToServer(updatedLearner);
  };

  const handleSelectTopic = (topicId: string) => {
    if (!learner) return;
    const topic = allTopics.find((t) => t.id === topicId) || allTopics[0];
    const existingProg = learner.topicProgress[topic.id] || createDefaultProgress(topic);
    const updatedLearner: LearnerProfile = {
      ...learner,
      activeTopicId: topic.id,
      topicProgress: {
        ...learner.topicProgress,
        [topic.id]: existingProg,
      },
    };
    setLearner(updatedLearner);
    setCurrentStage(existingProg.unlockedStage);
    syncLearnerToServer(updatedLearner);
  };

  const handleGenerateCustomTopic = async (promptEn: string) => {
    const data = await runAiJob<{ topic?: IELTSTopic; error?: string }>(
      '/api/ai/generate-topic',
      { promptEn, targetBand: learner?.targetBand ?? 7.5 },
      'Không thể tạo đề bài mới.'
    );
    if (!data.topic) {
      throw new Error(data.error || 'Không thể tạo đề bài mới.');
    }
    const created = data.topic;
    setCustomTopics((prev) => [...prev, created]);
    if (learner) {
      const prog = createDefaultProgress(created);
      const updated: LearnerProfile = {
        ...learner,
        activeTopicId: created.id,
        topicProgress: {
          ...learner.topicProgress,
          [created.id]: prog,
        },
      };
      setLearner(updated);
      setCurrentStage('00A');
      syncLearnerToServer(updated);
    }
  };

  const handleStage08BandDecision = async (
    decision: 'stay' | 'level_up',
    newTargetBand?: number,
    scorePercent?: number
  ) => {
    if (!learner) return;
    if (!learner.isDemo && auth.currentUser && learner.id === auth.currentUser.uid) {
      const updatedCloud = await promoteFirestoreLearnerBand(
        learner,
        decision,
        newTargetBand,
        scorePercent
      );
      setLearner(updatedCloud);
      lastSheetProgressSigRef.current = getBasicProgressSignature(updatedCloud);
      void pushLearnerSummaryToSheet(updatedCloud, 'progress', allTopics);
      if (decision === 'level_up') {
        setCurrentStage('00A');
      }
      return;
    }
    try {
      const res = await fetch(`/api/learners/${learner.id}/band`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, newTargetBand, scorePercent }),
      });
      const data = await parseJsonResponse<{ learner?: LearnerProfile; error?: string }>(res);
      if (!res.ok || !data.learner) {
        throw new Error(data.error || 'Không thể cập nhật cấp độ Band.');
      }
      setLearner(data.learner);
      lastSheetProgressSigRef.current = getBasicProgressSignature(data.learner);
      void pushLearnerSummaryToSheet(data.learner, 'progress', allTopics);
      if (decision === 'level_up') {
        setCurrentStage('00A');
      }
    } catch (err) {
      if (isApiUnavailableError(err)) {
        const updatedLocal = localPromoteBand(learner.id, decision, newTargetBand, scorePercent);
        setLearner(updatedLocal);
        lastSheetProgressSigRef.current = getBasicProgressSignature(updatedLocal);
        void pushLearnerSummaryToSheet(updatedLocal, 'progress', allTopics);
        if (decision === 'level_up') {
          setCurrentStage('00A');
        }
        return;
      }
      throw err;
    }
  };

  const effectiveAccessStatus = useMemo(() => {
    if (!learner) return 'pending' as const;
    return computeEffectiveAccessStatus(learner, nowTickMs);
  }, [learner, nowTickMs]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        learner={learner}
        owner={ownerInfo}
        syncStatus={syncStatus}
        onLogoutLearner={handleLogoutLearner}
        onOpenOwnerModal={() => setOwnerModalOpen(true)}
        onLogoutOwner={handleLogoutOwner}
        onToggleOwnerPortal={() => setShowOwnerPortal((s) => !s)}
        showOwnerPortal={showOwnerPortal}
      />

      <main className="flex-1 pb-14">
        {showOwnerPortal && ownerInfo && ownerToken ? (
          <OwnerPortal
            owner={ownerInfo}
            ownerToken={ownerToken}
            firebaseUser={firebaseUser}
            topics={allTopics}
            onConnectOwnerGoogle={handleConnectOwnerGoogle}
            onRefreshOwnerSession={(token, nextOwner) => {
              setOwnerToken(token);
              setOwnerInfo(nextOwner);
              setOwnerReauthNotice('');
            }}
            onRequireOwnerReauth={(message) => {
              setOwnerReauthNotice((prev) => prev || message);
              setOwnerModalOpen(true);
            }}
            onLogoutOwner={handleLogoutOwner}
            onTopicAdded={(t) => setCustomTopics((prev) => [...prev, t])}
            onBackToStudio={() => setShowOwnerPortal(false)}
          />
        ) : !learner ? (
          <OnboardingSection
            loading={authLoading}
            noticeMessage={deletedEvictNotice}
            onLoginSubmit={handleLoginSubmit}
          />
        ) : !learner.isDemo && effectiveAccessStatus !== 'active' ? (
          <AccessGateScreen
            learner={learner}
            effectiveStatus={effectiveAccessStatus}
            checking={accessCheckBusy}
            lastCheckMessage={accessCheckNote}
            onCheckAccessNow={() => checkCurrentLearnerAccess(true)}
            onLogoutLearner={handleLogoutLearner}
          />
        ) : (
          <div className="mx-auto max-w-[1320px] space-y-6 px-4 py-6 sm:px-6">
            {/* Persistent Tracker Banner & Stage Stepper */}
            <StageStepper
              learner={learner}
              activeProgress={activeProgress}
              currentStage={currentStage}
              unlockedStage={activeProgress.unlockedStage}
              onSelectStage={setCurrentStage}
              onLogoutLearner={handleLogoutLearner}
            />

            {/* Stage Views */}
            {currentStage === '00A' && (
              <Stage00A
                topics={visibleTopics}
                activeTopic={activeTopic}
                selectedApproach={selectedApproach}
                targetBand={learner.targetBand}
                topicProgress={learner.topicProgress}
                levelHistory={learner.levelHistory}
                isCompleted={activeProgress.stage00ACompleted}
                onSelectTopic={handleSelectTopic}
                onSelectApproach={(approachId) =>
                  updateActiveProgress((prev) => ({
                    ...prev,
                    selectedApproachId: approachId,
                  }))
                }
                onComplete00A={() => {
                  updateActiveProgress((prev) => ({
                    ...prev,
                    stage00ACompleted: true,
                    unlockedStage: maxStage(prev.unlockedStage, '00B'),
                  }));
                  setCurrentStage('00B');
                }}
                onGenerateCustomTopic={handleGenerateCustomTopic}
              />
            )}

            {currentStage === '00B' && (
              <Stage00B
                key={`${activeTopic.id}-${learner.targetBand}`}
                topic={activeTopic}
                progress={activeProgress.stage00B}
                targetBand={learner.targetBand}
                onUpdateProgress={(next00B: Stage00BProgress) =>
                  updateActiveProgress((prev) => ({
                    ...prev,
                    stage00B: next00B,
                  }))
                }
                onUnlockStage01={() => {
                  updateActiveProgress((prev) => ({
                    ...prev,
                    stage00B: { ...prev.stage00B, quizPassed100: true },
                    unlockedStage: maxStage(prev.unlockedStage, '01'),
                  }));
                  setCurrentStage('01');
                }}
              />
            )}

            {(['01', '02', '03', '04', '05', '06'] as WritingStageId[]).includes(
              currentStage as WritingStageId
            ) && (
              <WritingStage
                key={`${activeTopic.id}-${currentStage}`}
                topic={activeTopic}
                approach={selectedApproach}
                stageId={currentStage as WritingStageId}
                draft={activeProgress.drafts[currentStage as WritingStageId] || ''}
                stage05Draft={activeProgress.drafts['05'] || ''}
                stage06Brainstorm={activeProgress.stage06Brainstorm}
                evaluation={activeProgress.evaluations[currentStage as WritingStageId]}
                targetBand={learner.targetBand}
                isNextStageUnlocked={
                  STAGE_SEQUENCE.findIndex((s) => s.id === activeProgress.unlockedStage) >
                  STAGE_SEQUENCE.findIndex((s) => s.id === currentStage)
                }
                onSelectApproach={(approachId) =>
                  updateActiveProgress((prev) => ({
                    ...prev,
                    selectedApproachId: approachId,
                  }))
                }
                onDraftChange={(text) =>
                  updateActiveProgress((prev) => ({
                    ...prev,
                    drafts: {
                      ...prev.drafts,
                      [currentStage as WritingStageId]: text,
                    },
                  }))
                }
                onStage06BrainstormChange={(nextBrainstorm: Stage06Brainstorm) =>
                  updateActiveProgress((prev) => ({
                    ...prev,
                    stage06Brainstorm: nextBrainstorm,
                  }))
                }
                onEvaluationComplete={(ev: StageEvaluation) =>
                  updateActiveProgress((prev) => {
                    const targetUnlock =
                      ev.stageId === '06' ? '08' : getNextStage(currentStage);
                    const nextUnlocked = ev.passed
                      ? maxStage(prev.unlockedStage, targetUnlock)
                      : prev.unlockedStage;
                    return {
                      ...prev,
                      unlockedStage: nextUnlocked,
                      evaluations: {
                        ...prev.evaluations,
                        [ev.stageId]: ev,
                      },
                      evaluationHistory: [...prev.evaluationHistory, ev],
                    };
                  })
                }
                onGoNextStage={() => setCurrentStage(getNextStage(currentStage))}
              />
            )}

            {currentStage === '07' && (
              <Stage07ReportView
                learner={learner}
                topic={activeTopic}
                evaluations={activeProgress.evaluations}
                evaluationHistory={activeProgress.evaluationHistory}
                report={activeProgress.stage07Report}
                onReportGenerated={(report: Stage07Report) =>
                  updateActiveProgress((prev) => ({
                    ...prev,
                    stage07Report: report,
                    unlockedStage: maxStage(prev.unlockedStage, '08'),
                  }))
                }
                onGoStage08={() => {
                  updateActiveProgress((prev) => ({
                    ...prev,
                    unlockedStage: maxStage(prev.unlockedStage, '08'),
                  }));
                  setCurrentStage('08');
                }}
                onRestartCurrentTopic={() => setCurrentStage('00A')}
                onGoNewTopic={() => setCurrentStage('00A')}
              />
            )}

            {currentStage === '08' && (
              <Stage08ReviewChallenge
                key={`${activeTopic.id}-${learner.targetBand}-08`}
                learner={learner}
                topic={activeTopic}
                allRequiredTopics={requiredTopics}
                approach={selectedApproach}
                reviewState={activeProgress.stage08Review}
                onSaveAttempt={(scorePercent, passed90) =>
                  updateActiveProgress((prev) => ({
                    ...prev,
                    stage08Review: {
                      completedAt: new Date().toISOString(),
                      lastScorePercent: scorePercent,
                      passed90: Boolean(prev.stage08Review?.passed90 || passed90),
                      attempts: (prev.stage08Review?.attempts || 0) + 1,
                      decision: prev.stage08Review?.decision,
                      promotedToBand: prev.stage08Review?.promotedToBand,
                    },
                  }))
                }
                onBandDecision={handleStage08BandDecision}
                onSelectTopic={handleSelectTopic}
                onGoBackPractice={() => setCurrentStage('00A')}
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-teal-200/70 bg-[#FFFDF9]/85 py-5 text-center text-sm font-semibold text-slate-700 print:hidden">
        <span>trainers-for-writing-task-02</span>
        <span aria-hidden="true"> · </span>
        <span>Phương pháp PEEL + Logical Thinking (A → B → C)</span>
        <span aria-hidden="true"> · </span>
        <span className="text-teal-800">Giáo viên/người sở hữu: Lê Quốc Thái</span>
      </footer>

      <OwnerPortalModal
        open={ownerModalOpen}
        defaultEmail={showOwnerPortal ? 'Thompsonleee2@gmail.com' : undefined}
        noticeMessage={ownerReauthNotice}
        onClose={() => {
          setOwnerReauthNotice('');
          setOwnerModalOpen(false);
        }}
        onSuccess={handleOwnerLoginSuccess}
      />
    </div>
  );
}
