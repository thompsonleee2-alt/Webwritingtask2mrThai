import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Cloud,
  Eye,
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
  WritingStageId,
} from '../types';
import { normalizeIeltsBand } from '../utils/bandRules';
import {
  deleteFirestoreLearner,
  resetFirestoreLearnerStage,
  subscribeAllFirestoreLearners,
} from '../utils/firestoreSync';
import { isApiUnavailableError, parseJsonResponse } from '../utils/safeFetch';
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
  const [cloudLearners, setCloudLearners] = useState<LearnerProfile[]>([]);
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
    const byId = new Map<string, LearnerProfile>();
    serverLearners.forEach((l) => byId.set(l.id, l));
    cloudLearners.forEach((cl) => {
      // Cloud Firestore records override same ID or same email non-demo record
      for (const [k, existing] of byId.entries()) {
        if (
          !existing.isDemo &&
          existing.email.toLowerCase() === cl.email.toLowerCase() &&
          k !== cl.id
        ) {
          byId.delete(k);
        }
      }
      byId.set(cl.id, cl);
    });
    return Array.from(byId.values()).sort(
      (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
    );
  }, [serverLearners, cloudLearners]);

  const fetchLearners = async () => {
    setLoading(true);
    setError('');
    if (isFirebaseSessionToken) {
      const localList = getLocalAllLearners();
      setServerLearners(localList);
      if (!selectedLearnerId && localList.length > 0) {
        setSelectedLearnerId(localList[0].id);
      }
      setLoading(false);
      return;
    }
    try {
      const res = await fetch('/api/admin/learners', {
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      const data = await parseJsonResponse<{ learners?: LearnerProfile[]; error?: string }>(res);
      if (!res.ok || !data.learners) {
        throw new Error(data.error || 'Không thể tải danh sách học viên.');
      }
      setServerLearners(data.learners);
      if (!selectedLearnerId && data.learners.length > 0) {
        setSelectedLearnerId(data.learners[0].id);
      }
    } catch (err) {
      if (isApiUnavailableError(err)) {
        const localList = getLocalAllLearners();
        setServerLearners(localList);
        if (!selectedLearnerId && localList.length > 0) {
          setSelectedLearnerId(localList[0].id);
        }
      } else {
        setError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu quản trị.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLearners();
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
        if (list.length > 0 && !selectedLearnerId) {
          setSelectedLearnerId(list[0].id);
        }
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
    let passed00B = 0;
    let reached06 = 0;
    const bands: number[] = [];

    learners.forEach((l) => {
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
      total: learners.length,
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
            onClick={fetchLearners}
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

      {/* Cloud Sync Banner */}
      {isOwnerGoogleConnected ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/80 px-5 py-3.5 text-sm font-bold text-emerald-950">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            <span>
              Đang đồng bộ Real-time từ Firebase Firestore ({cloudLearners.length} hồ sơ đám mây từ mọi địa điểm)
            </span>
          </span>
          <span className="font-mono text-xs text-emerald-800">{firebaseUser?.email}</span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 px-5 py-4">
          <div className="text-sm font-medium text-amber-950">
            <strong className="font-extrabold">Chưa bật đồng bộ Đám mây Firebase:</strong> Kết nối tài khoản Google{' '}
            <span className="font-mono font-bold">Thompsonleee2@gmail.com</span> để tự động nhận dữ liệu học viên đăng nhập từ các nơi khác theo thời gian thực.
          </div>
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
                  err instanceof Error
                    ? err.message
                    : 'Không thể kết nối Google Chính chủ.'
                );
              } finally {
                setConnectingGoogle(false);
              }
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 cursor-pointer shrink-0"
          >
            <Cloud className="h-3.5 w-3.5" />
            <span>{connectingGoogle ? 'Đang kết nối...' : 'Kết nối Google Chính chủ'}</span>
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ['Tổng học viên', String(stats.total), 'border-teal-200 bg-teal-50/60 text-teal-800'],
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
            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {filteredLearners.map((item) => {
                const prog = item.topicProgress[item.activeTopicId];
                const isSelected = item.id === selectedLearnerId;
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
                      <div className="flex items-center gap-2">
                        <span className="truncate text-base font-extrabold text-slate-900">
                          {item.fullName}
                        </span>
                        {item.isDemo && (
                          <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-800">
                            Demo
                          </span>
                        )}
                      </div>
                      <div className="truncate text-sm font-medium text-slate-700">
                        {item.email} · Sinh {item.dob}
                      </div>
                      <div className="mt-1 text-xs font-bold text-teal-800">
                        Giai đoạn:{' '}
                        {prog?.unlockedStage === '00A'
                          ? 'Nền tảng 01'
                          : prog?.unlockedStage === '00B'
                            ? 'Nền tảng 02'
                            : prog?.unlockedStage || 'Nền tảng 01'}{' '}
                        · Band{' '}
                        <span className="font-mono tabular-nums">
                          {(item.currentBand ?? 6.0).toFixed(1)} → {item.targetBand.toFixed(1)}
                        </span>
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedLearnerId(item.id)}
                        className="rounded-xl border border-violet-200 bg-white p-2.5 text-violet-700 hover:bg-violet-100 cursor-pointer"
                        title="Xem chi tiết bài làm"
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
                  <div className="text-sm font-medium text-slate-600">
                    Đề hiện tại:{' '}
                    {topics.find((t) => t.id === selectedLearner.activeTopicId)?.titleVi ||
                      selectedLearner.activeTopicId}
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
                    {activeTopicProg?.unlockedStage === '00A'
                      ? 'Nền tảng 01'
                      : activeTopicProg?.unlockedStage === '00B'
                        ? 'Nền tảng 02'
                        : activeTopicProg?.unlockedStage || 'Nền tảng 01'}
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
