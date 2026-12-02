import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  Cloud,
  Eye,
  FileSpreadsheet,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { OWNER_FIREBASE_EMAIL } from '../firebase';
import type {
  IELTSTopic,
  LearnerProfile,
  OwnerSessionInfo,
  StageEvaluation,
  StageId,
  TopicProgress,
  WritingStageId,
} from '../types';
import { normalizeIeltsBand } from '../utils/bandRules';
import {
  deleteFirestoreLearner,
  resetFirestoreLearnerStage,
  subscribeAllFirestoreLearners,
} from '../utils/firestoreSync';
import { isApiUnavailableError, parseJsonResponse } from '../utils/safeFetch';
import { fetchLearnersFromSheet } from '../utils/sheetSync';
import {
  getLocalAllLearners,
  isLocalOwnerToken,
  localDeleteLearner,
  localResetLearnerStage,
} from '../utils/localLearnerStore';

interface OwnerPortalProps {
  owner: OwnerSessionInfo;
  ownerToken: string;
  firebaseUser: User | null;
  topics: IELTSTopic[];
  onConnectOwnerGoogle: () => Promise<void>;
  onLogoutOwner: () => void;
  onTopicAdded: (topic: IELTSTopic) => void;
  onBackToStudio: () => void;
}

const STAGE_RANK: StageId[] = ['00A', '00B', '01', '02', '03', '04', '05', '06', '07', '08'];

function formatStageLabel(stage?: StageId): string {
  if (!stage || stage === '00A') return 'Nền tảng 01';
  if (stage === '00B') return 'Nền tảng 02';
  return `Giai đoạn ${stage}`;
}

function formatDateTimeVi(iso?: string): string {
  if (!iso) return 'Chưa rõ';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Chưa rõ';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getActivityBadge(iso?: string): { label: string; isLive: boolean } | null {
  if (!iso) return null;
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return null;
  const diffMs = Date.now() - ts;
  if (diffMs <= 15 * 60 * 1000) {
    return { label: 'Đang hoạt động', isLive: true };
  }
  if (diffMs <= 24 * 60 * 60 * 1000) {
    return { label: 'Hoạt động hôm nay', isLive: false };
  }
  return null;
}

function mergeTwoLearnerProfiles(base: LearnerProfile, incoming: LearnerProfile): LearnerProfile {
  const baseTs = new Date(base.lastActiveAt || 0).getTime() || 0;
  const incomingTs = new Date(incoming.lastActiveAt || 0).getTime() || 0;
  const primary = incomingTs >= baseTs ? incoming : base;
  const secondary = incomingTs >= baseTs ? base : incoming;

  const mergedTopicProgress: Record<string, TopicProgress> = {
    ...secondary.topicProgress,
  };

  Object.entries(primary.topicProgress || {}).forEach(([tId, pProg]) => {
    const sProg = secondary.topicProgress?.[tId];
    if (!sProg) {
      mergedTopicProgress[tId] = pProg;
      return;
    }
    const pRank = STAGE_RANK.indexOf(pProg.unlockedStage);
    const sRank = STAGE_RANK.indexOf(sProg.unlockedStage);
    const higherStage = pRank >= sRank ? pProg.unlockedStage : sProg.unlockedStage;

    // Prefer detailed evaluations (e.g. from Server/Firestore) while keeping any newer stage scores
    const mergedEvals: Partial<Record<WritingStageId, StageEvaluation>> = {
      ...sProg.evaluations,
    };
    Object.entries(pProg.evaluations || {}).forEach(([st, ev]) => {
      if (!ev) return;
      const existingEv = mergedEvals[st as WritingStageId];
      if (!existingEv || (ev.wordCount > 0 && existingEv.wordCount === 0)) {
        mergedEvals[st as WritingStageId] = ev;
      } else if (existingEv.wordCount > 0 && ev.wordCount === 0) {
        // Keep existing richer essay text, update score if incoming is newer
        mergedEvals[st as WritingStageId] = existingEv;
      } else {
        mergedEvals[st as WritingStageId] = ev;
      }
    });

    mergedTopicProgress[tId] = {
      ...sProg,
      ...pProg,
      unlockedStage: higherStage,
      stage00ACompleted: Boolean(pProg.stage00ACompleted || sProg.stage00ACompleted),
      stage00B: {
        ...sProg.stage00B,
        ...pProg.stage00B,
        quizPassed100: Boolean(pProg.stage00B?.quizPassed100 || sProg.stage00B?.quizPassed100),
      },
      drafts: Object.keys(pProg.drafts || {}).length > 0 ? pProg.drafts : sProg.drafts,
      evaluations: mergedEvals,
      evaluationHistory:
        (pProg.evaluationHistory || []).length >= (sProg.evaluationHistory || []).length
          ? pProg.evaluationHistory
          : sProg.evaluationHistory,
      stage07Report: pProg.stage07Report || sProg.stage07Report,
      stage08Review: pProg.stage08Review || sProg.stage08Review,
    };
  });

  const earliestCreated =
    [base.createdAt, incoming.createdAt]
      .filter(Boolean)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())[0] || primary.createdAt;

  return {
    ...secondary,
    ...primary,
    createdAt: earliestCreated,
    topicProgress: mergedTopicProgress,
    levelHistory:
      (primary.levelHistory || []).length >= (secondary.levelHistory || []).length
        ? primary.levelHistory
        : secondary.levelHistory,
  };
}

export const OwnerPortal: React.FC<OwnerPortalProps> = ({
  owner,
  ownerToken,
  firebaseUser,
  topics,
  onConnectOwnerGoogle,
  onLogoutOwner,
  onTopicAdded,
  onBackToStudio,
}) => {
  const [serverLearners, setServerLearners] = useState<LearnerProfile[]>([]);
  const [sheetLearners, setSheetLearners] = useState<LearnerProfile[]>([]);
  const [cloudLearners, setCloudLearners] = useState<LearnerProfile[]>([]);
  const [sheetStatus, setSheetStatus] = useState<{
    configured: boolean;
    needsScriptUpdate: boolean;
    fetchFailed?: boolean;
  }>({ configured: false, needsScriptUpdate: false, fetchFailed: false });
  const [loading, setLoading] = useState(true);
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedLearnerId, setSelectedLearnerId] = useState<string | null>(null);
  const [newPromptEn, setNewPromptEn] = useState('');
  const [addingTopic, setAddingTopic] = useState(false);

  const isOwnerGoogleConnected = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      firebaseUser.email?.trim().toLowerCase() === OWNER_FIREBASE_EMAIL
  );

  const isFirebaseSessionToken =
    ownerToken.startsWith('firebase-owner-') || isLocalOwnerToken(ownerToken);

  const learners = useMemo(() => {
    const byKey = new Map<string, LearnerProfile>();
    const addRecord = (item: LearnerProfile) => {
      const key = item.isDemo
        ? `demo:${item.id}`
        : item.email.trim().toLowerCase() || `id:${item.id}`;
      const existing = byKey.get(key);
      byKey.set(key, existing ? mergeTwoLearnerProfiles(existing, item) : item);
    };

    serverLearners.forEach(addRecord);
    sheetLearners.forEach(addRecord);
    cloudLearners.forEach(addRecord);

    return Array.from(byKey.values()).sort(
      (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
    );
  }, [serverLearners, sheetLearners, cloudLearners]);

  useEffect(() => {
    if (!selectedLearnerId && learners.length > 0) {
      setSelectedLearnerId(learners[0].id);
    }
  }, [learners, selectedLearnerId]);

  const fetchLearners = async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    setError('');

    const sheetPromise = fetchLearnersFromSheet(ownerToken).catch(() => ({
      configured: false,
      needsScriptUpdate: false,
      fetchFailed: false,
      learners: [],
    }));

    const localOrServerPromise = (async () => {
      if (isFirebaseSessionToken) {
        return getLocalAllLearners();
      }
      try {
        const res = await fetch(`/api/admin/learners?t=${Date.now()}`, {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${ownerToken}` },
        });
        const data = await parseJsonResponse<{ learners?: LearnerProfile[]; error?: string }>(res);
        if (!res.ok || !data.learners) {
          throw new Error(data.error || 'Không thể tải danh sách học viên.');
        }
        return data.learners;
      } catch (err) {
        if (isApiUnavailableError(err)) {
          return getLocalAllLearners();
        }
        throw err;
      }
    })();

    try {
      const [sheetRes, localOrServerList] = await Promise.all([
        sheetPromise,
        localOrServerPromise,
      ]);
      setSheetLearners(sheetRes.learners);
      setSheetStatus({
        configured: sheetRes.configured,
        needsScriptUpdate: sheetRes.needsScriptUpdate,
        fetchFailed: sheetRes.fetchFailed,
      });
      setServerLearners(localOrServerList);
    } catch (err) {
      const sheetRes = await sheetPromise;
      setSheetLearners(sheetRes.learners);
      setSheetStatus({
        configured: sheetRes.configured,
        needsScriptUpdate: sheetRes.needsScriptUpdate,
        fetchFailed: sheetRes.fetchFailed,
      });
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu quản trị.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchLearners(false);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        fetchLearners(true);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const intervalId = window.setInterval(() => {
      fetchLearners(true);
    }, 15000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerToken]);

  useEffect(() => {
    if (!isOwnerGoogleConnected) {
      setCloudLearners([]);
      return;
    }
    const unsub = subscribeAllFirestoreLearners(
      (list) => {
        setCloudLearners(list);
      },
      (err) => {
        console.warn('[OwnerPortal Firestore]', err);
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwnerGoogleConnected]);

  const filteredLearners = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return learners;
    return learners.filter(
      (l) => l.fullName.toLowerCase().includes(q) || l.email.toLowerCase().includes(q)
    );
  }, [learners, search]);

  const selectedLearner = useMemo(
    () => learners.find((l) => l.id === selectedLearnerId) || null,
    [learners, selectedLearnerId]
  );

  const stats = useMemo(() => {
    let registeredCount = 0;
    let activeTodayCount = 0;
    let passed00B = 0;
    let reached06 = 0;
    const bands: number[] = [];
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;

    learners.forEach((l) => {
      if (!l.isDemo) {
        registeredCount++;
        const ts = new Date(l.lastActiveAt || 0).getTime();
        if (!Number.isNaN(ts) && ts >= dayAgo) {
          activeTodayCount++;
        }
      }
      const prog = l.topicProgress[l.activeTopicId];
      if (!prog) return;
      if (prog.stage00B?.quizPassed100) passed00B++;
      if (prog.unlockedStage === '06' || prog.unlockedStage === '07' || prog.unlockedStage === '08') {
        reached06++;
      }
      Object.values(prog.evaluations || {}).forEach((ev) => {
        if (ev) bands.push(ev.scores.overallBand);
      });
    });

    const avgBand =
      bands.length > 0
        ? normalizeIeltsBand(bands.reduce((a, b) => a + b, 0) / bands.length).toFixed(1)
        : '—';

    return {
      registeredCount,
      activeTodayCount,
      passed00B,
      reached06,
      avgBand,
    };
  }, [learners]);

  const handleDeleteLearner = async (id: string) => {
    const target = learners.find((l) => l.id === id);
    if (isOwnerGoogleConnected && target?.ownerUid) {
      try {
        await deleteFirestoreLearner(id);
        setCloudLearners((prev) => prev.filter((l) => l.id !== id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không thể xóa hồ sơ trên Firestore.');
      }
    }
    if (isFirebaseSessionToken) {
      localDeleteLearner(id);
      setServerLearners((prev) => prev.filter((l) => l.id !== id));
      if (selectedLearnerId === id) setSelectedLearnerId(null);
      return;
    }
    try {
      const res = await fetch(`/api/admin/learners/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      if (res.ok) {
        setServerLearners((prev) => prev.filter((l) => l.id !== id));
        if (selectedLearnerId === id) {
          setSelectedLearnerId(null);
        }
      }
    } catch (err) {
      if (isApiUnavailableError(err)) {
        localDeleteLearner(id);
        setServerLearners((prev) => prev.filter((l) => l.id !== id));
        if (selectedLearnerId === id) setSelectedLearnerId(null);
      }
    }
  };

  const handleResetStage = async (id: string, targetStage: StageId) => {
    const target = learners.find((l) => l.id === id);
    if (isOwnerGoogleConnected && target?.ownerUid) {
      try {
        const updatedCloud = await resetFirestoreLearnerStage(target, targetStage);
        setCloudLearners((prev) => prev.map((l) => (l.id === id ? updatedCloud : l)));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không thể đặt lại tiến độ trên Firestore.');
      }
    }
    if (isFirebaseSessionToken) {
      const updated = localResetLearnerStage(id, targetStage);
      if (updated) {
        setServerLearners((prev) => prev.map((l) => (l.id === id ? updated : l)));
      }
      return;
    }
    try {
      const res = await fetch(`/api/admin/learners/${id}/reset-stage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ targetStage }),
      });
      const data = await parseJsonResponse<{ learner?: LearnerProfile }>(res);
      if (res.ok && data.learner) {
        setServerLearners((prev) => prev.map((l) => (l.id === id ? data.learner! : l)));
      }
    } catch (err) {
      if (isApiUnavailableError(err)) {
        const updated = localResetLearnerStage(id, targetStage);
        if (updated) {
          setServerLearners((prev) => prev.map((l) => (l.id === id ? updated : l)));
        }
      }
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPromptEn.trim().length < 20) return;
    setError('');
    setAddingTopic(true);
    try {
      const res = await fetch('/api/ai/generate-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptEn: newPromptEn.trim() }),
      });
      const data = await parseJsonResponse<{ topic?: IELTSTopic; error?: string }>(res);
      if (!res.ok || !data.topic) {
        throw new Error(data.error || 'Không thể tạo đề bài mới bằng Gemini AI.');
      }
      onTopicAdded(data.topic);
      setNewPromptEn('');
    } catch (err) {
      setError(
        isApiUnavailableError(err)
          ? 'Tính năng tạo đề bài tự động bằng Gemini AI cần kết nối máy chủ API đang hoạt động.'
          : err instanceof Error
            ? err.message
            : 'Không thể tạo đề bài mới.'
      );
    } finally {
      setAddingTopic(false);
    }
  };

  const activeTopicProg = selectedLearner
    ? selectedLearner.topicProgress[selectedLearner.activeTopicId]
    : undefined;

  const evalEntries = useMemo(() => {
    if (!activeTopicProg) return [];
    const order: WritingStageId[] = ['01', '02', '03', '04', '05', '06'];
    return order
      .map((s) => activeTopicProg.evaluations[s])
      .filter((ev): ev is StageEvaluation => Boolean(ev));
  }, [activeTopicProg]);

  return (
    <div className="mx-auto max-w-[1340px] space-y-6 px-4 py-8 sm:px-6 animate-fade-slide-up">
      {/* Admin Top Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Cổng Quản Trị Chính Chủ</span>
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Bảng Điều Khiển Giáo Viên/Người Sở Hữu — {owner.fullName}
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Email định danh: {owner.email} · Quản lý hồ sơ học viên, bài nộp 01–08 &amp; kho đề PEEL
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchLearners(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Làm mới dữ liệu</span>
          </button>
          <button
            type="button"
            onClick={onBackToStudio}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Xem giao diện học viên
          </button>
          <button
            type="button"
            onClick={onLogoutOwner}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rose-800 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Đăng xuất Chính chủ</span>
          </button>
        </div>
      </div>

      {/* Unified 2-Way Sync Status Strip */}
      {sheetStatus.needsScriptUpdate ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 px-5 py-3.5 text-sm font-medium text-amber-950">
          <div className="flex items-start gap-2.5">
            <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong className="font-extrabold">Google Sheet đã kết nối chiều gửi:</strong> Hãy cập nhật hàm{' '}
              <span className="font-mono font-bold">doGet</span> &amp; <span className="font-mono font-bold">doPost</span> mới trong Apps Script và{' '}
              <strong>Triển khai phiên bản mới (New version)</strong> để web tự đọc danh sách học viên từ xa về bảng này.
            </span>
          </div>
        </div>
      ) : sheetStatus.fetchFailed ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 px-5 py-3.5 text-sm font-medium text-amber-950">
          <div className="flex items-start gap-2.5">
            <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong className="font-extrabold">Trình duyệt đang chặn đọc trực tiếp từ Google Sheet (Brave Shields / CORS):</strong> Hãy tắt biểu tượng Khiên Brave (Shields) cho trang web này hoặc đăng nhập Chính chủ trên link máy chủ chính để luôn đồng bộ đầy đủ.
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 px-5 py-3.5 text-sm font-semibold text-teal-950">
          <div className="flex flex-wrap items-center gap-3">
            {sheetStatus.configured && (
              <span className="inline-flex items-center gap-2 text-emerald-900">
                <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                <span>
                  Đồng bộ 2 chiều Google Sheet: <strong>{sheetLearners.length}</strong> học viên từ xa
                </span>
              </span>
            )}
            {isOwnerGoogleConnected && (
              <span className="inline-flex items-center gap-2 text-teal-900">
                <CheckCircle2 className="h-4 w-4 text-teal-700" />
                <span>
                  Đám mây Firestore: <strong>{cloudLearners.length}</strong> hồ sơ ({firebaseUser?.email})
                </span>
              </span>
            )}
            {!sheetStatus.configured && !isOwnerGoogleConnected && (
              <span className="text-slate-700">
                Đang hiển thị hồ sơ học viên đã đăng ký từ máy chủ &amp; bộ nhớ cục bộ.
              </span>
            )}
          </div>

          {!isOwnerGoogleConnected && (
            <button
              type="button"
              disabled={connectingGoogle}
              onClick={async () => {
                setError('');
                setConnectingGoogle(true);
                try {
                  await onConnectOwnerGoogle();
                } catch (err) {
                  setError(
                    err instanceof Error ? err.message : 'Không thể kết nối Google Chính chủ.'
                  );
                } finally {
                  setConnectingGoogle(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-white px-3.5 py-2 text-xs font-bold text-teal-900 shadow-xs hover:bg-teal-100 disabled:opacity-60 cursor-pointer shrink-0"
            >
              <Cloud className="h-3.5 w-3.5 text-teal-700" />
              <span>{connectingGoogle ? 'Đang kết nối...' : 'Kết nối thêm Đám mây'}</span>
            </button>
          )}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          ['Đã đăng ký', String(stats.registeredCount), 'border-teal-200 bg-teal-50/60 text-teal-800'],
          ['Hoạt động 24h qua', String(stats.activeTodayCount), 'border-emerald-300 bg-emerald-50/70 text-emerald-800'],
          ['Đạt 100% Từ vựng', String(stats.passed00B), 'border-violet-200 bg-violet-50/60 text-violet-800'],
          ['Tới Tự viết 06–08', String(stats.reached06), 'border-rose-200 bg-rose-50/60 text-rose-800'],
          ['Overall Band TB', stats.avgBand, 'border-amber-300 bg-amber-50/60 text-amber-900'],
        ].map(([label, val, classes]) => (
          <div key={label} className={`rounded-3xl border p-5 shadow-xs ${classes}`}>
            <div className="text-xs font-bold text-slate-700">{label}</div>
            <div className="mt-2 font-mono tabular-nums text-3xl font-extrabold">{val}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-300 bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-900">
          {error}
        </div>
      )}

      {/* Main Split: Learner Directory + Detail Inspector */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              Danh sách Học viên ({filteredLearners.length})
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên hoặc Gmail..."
                className="rounded-xl border border-teal-200 bg-[#FFFDF9] pl-9 pr-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-teal-600"
              />
            </div>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm font-medium text-slate-600">
              Đang tải hồ sơ học viên...
            </div>
          ) : (
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {filteredLearners.map((item) => {
                const prog = item.topicProgress[item.activeTopicId];
                const isSelected = item.id === selectedLearnerId;
                const activityBadge = !item.isDemo ? getActivityBadge(item.lastActiveAt) : null;
                const evalCount = (['01', '02', '03', '04', '05', '06'] as WritingStageId[]).filter(
                  (st) => Boolean(prog?.evaluations?.[st])
                ).length;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50/80'
                        : 'border-teal-200 bg-[#FFFDF9] hover:bg-teal-50/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedLearnerId(item.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-base font-extrabold text-slate-900">
                          {item.fullName}
                        </span>
                        {activityBadge && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                              activityBadge.isLive
                                ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
                                : 'border-teal-200 bg-teal-50 text-teal-800'
                            }`}
                          >
                            {activityBadge.label}
                          </span>
                        )}
                        {item.isDemo && (
                          <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-800">
                            Demo
                          </span>
                        )}
                      </div>
                      <div className="truncate text-sm font-medium text-slate-700">
                        {item.email}
                        {item.dob ? ` · Sinh ${item.dob}` : ''}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-teal-800">
                        <span>
                          {formatStageLabel(prog?.unlockedStage)} · Quiz 00B:{' '}
                          {prog?.stage00B?.quizPassed100 ? 'Đạt' : 'Chưa'} · {evalCount}/6 bài
                        </span>
                        <span className="font-mono tabular-nums text-violet-800">
                          Band {(item.currentBand ?? 6.0).toFixed(1)} → {item.targetBand.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <Clock className="h-3 w-3" />
                        <span>Hoạt động: {formatDateTimeVi(item.lastActiveAt)}</span>
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedLearnerId(item.id)}
                        className="rounded-xl border border-violet-200 bg-white p-2.5 text-violet-700 hover:bg-violet-100 cursor-pointer"
                        title="Xem chi tiết tiến độ"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLearner(item.id)}
                        className="rounded-xl border border-rose-200 bg-white p-2.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
                        title="Xóa hồ sơ"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Learner Inspector */}
        <div className="space-y-4 rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs lg:col-span-6">
          {!selectedLearner ? (
            <div className="py-14 text-center text-sm font-medium text-slate-600">
              Chọn một học viên bên trái để xem chi tiết tiến độ và bài chấm IELTS.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-100 pb-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    Chi tiết: {selectedLearner.fullName}
                  </h3>
                  <div className="text-sm font-medium text-slate-700">
                    Đề hiện tại:{' '}
                    {topics.find((t) => t.id === selectedLearner.activeTopicId)?.titleVi ||
                      selectedLearner.activeTopicId}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
                    <span>Đăng ký: {formatDateTimeVi(selectedLearner.createdAt)}</span>
                    <span>·</span>
                    <span>Hoạt động gần nhất: {formatDateTimeVi(selectedLearner.lastActiveAt)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleResetStage(selectedLearner.id, '00A')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Đặt lại về Nền tảng 01</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-2xl border border-teal-200 bg-teal-50 p-3.5">
                  <div className="text-xs font-bold text-slate-600">Giai đoạn mở khóa</div>
                  <div className="mt-1 font-mono text-lg font-extrabold text-teal-800">
                    {formatStageLabel(activeTopicProg?.unlockedStage)}
                  </div>
                </div>
                <div className="rounded-2xl border border-violet-200 bg-violet-50 p-3.5">
                  <div className="text-xs font-bold text-slate-600">Quiz Từ vựng 100%</div>
                  <div className="mt-1 text-base font-extrabold text-violet-800">
                    {activeTopicProg?.stage00B.quizPassed100 ? 'Đã đạt ✓' : 'Chưa đạt'}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-[#FFFDF9] p-3.5">
                  <div className="text-xs font-bold text-slate-600">Số bài đã chấm</div>
                  <div className="mt-1 font-mono text-lg font-extrabold text-slate-900">
                    {evalEntries.length}/6 bước
                  </div>
                </div>
              </div>

              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {evalEntries.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-violet-200 p-6 text-center text-sm font-medium text-slate-600">
                    Học viên này chưa nộp bài viết ở Giai đoạn 01–06.
                  </div>
                ) : (
                  evalEntries.map((ev) => (
                    <div
                      key={ev.stageId}
                      className="rounded-2xl border border-teal-200 bg-[#FFFDF9] p-4 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-extrabold text-teal-800">
                          Giai đoạn {ev.stageId} · Overall {ev.scores.overallBand.toFixed(1)}
                        </span>
                        <span className="font-mono tabular-nums text-xs font-bold text-slate-700">
                          TR {ev.scores.tr.toFixed(1)} / CC {ev.scores.cc.toFixed(1)} / LR{' '}
                          {ev.scores.lr.toFixed(1)} / GRA {ev.scores.gra.toFixed(1)}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 font-medium leading-relaxed text-slate-800">
                        {ev.learnerText}
                      </p>
                      <p className="mt-2 text-xs font-bold text-indigo-950">
                        Nhận xét: {ev.summaryVi}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Topic to Studio Library */}
      <form
        onSubmit={handleAddTopic}
        className="rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs sm:p-7"
      >
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
          <Plus className="h-4 w-4" />
          <span>Mở rộng Kho đề Giảng dạy</span>
        </div>
        <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
          Thêm đề bài IELTS Writing Task 2 mới cho học viên luyện tập
        </h3>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={newPromptEn}
            onChange={(e) => setNewPromptEn(e.target.value)}
            placeholder="Nhập đề bài IELTS Writing Task 2 bằng tiếng Anh..."
            className="flex-1 rounded-2xl border border-teal-200 bg-[#FFFDF9] px-4 py-3 text-[15px] font-medium text-slate-900 outline-none focus:border-teal-600"
          />
          <button
            type="submit"
            disabled={addingTopic}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>{addingTopic ? 'Đang tạo bộ PEEL...' : 'Tạo & Lưu vào Kho đề'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
