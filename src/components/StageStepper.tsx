import React, { useMemo } from 'react';
import { ArrowUturnLeftIcon } from './StageStepperIcons';
import { Check, Lock, LogOut } from 'lucide-react';
import type { LearnerProfile, StageEvaluation, StageId, TopicProgress } from '../types';
import { BUILTIN_TOPICS } from '../data/topics';
import { evaluateAllTopicsBandMastery, normalizeIeltsBand } from '../utils/bandRules';

export const STAGE_SEQUENCE: { id: StageId; shortTitle: string; fullTitle: string }[] = [
  {
    id: '00A',
    shortTitle: 'Nền tảng 01 · Phân tích PEEL',
    fullTitle: 'Giai đoạn Nền tảng 01: Phân tích đề, hướng tiếp cận & Template theo Band',
  },
  {
    id: '00B',
    shortTitle: 'Nền tảng 02 · Từ vựng 100%',
    fullTitle: 'Giai đoạn Nền tảng 02: Kiến thức nền, Bảng từ 20–30 mục, Flashcards UK/US & Quiz 100%',
  },
  { id: '01', shortTitle: '01 · Dịch Mở bài', fullTitle: 'Dịch Mở bài (Introduction) theo khung PEEL' },
  { id: '02', shortTitle: '02 · Dịch Thân bài 1', fullTitle: 'Dịch Thân bài 01 (Chuỗi A → B → C)' },
  { id: '03', shortTitle: '03 · Dịch Thân bài 2', fullTitle: 'Dịch Thân bài 02 (Chuỗi A → B → C)' },
  { id: '04', shortTitle: '04 · Dịch Kết luận', fullTitle: 'Dịch Kết luận khẳng định lập trường' },
  { id: '05', shortTitle: '05 · Dịch Cả bài', fullTitle: 'Dịch & ghép hoàn chỉnh cả bài Task 2' },
  { id: '06', shortTitle: '06 · Tự viết độc lập', fullTitle: 'Tự viết độc lập áp dụng PEEL + A → B → C' },
  { id: '07', shortTitle: '07 · Báo cáo cải thiện', fullTitle: 'Biểu đồ & 2 Bảng đối chiếu lỗi / Câu chuẩn theo Band' },
  {
    id: '08',
    shortTitle: '08 · Ôn tập & Lên Band',
    fullTitle: 'Ôn tập từ vựng, kiểm tra dịch ý tưởng ngẫu nhiên (> 90%) & Lên Band',
  },
];

interface StageStepperProps {
  learner: LearnerProfile;
  activeProgress: TopicProgress;
  currentStage: StageId;
  unlockedStage: StageId;
  onSelectStage: (stage: StageId) => void;
  onLogoutLearner: () => void;
}

export const StageStepper: React.FC<StageStepperProps> = ({
  learner,
  activeProgress,
  currentStage,
  unlockedStage,
  onSelectStage,
  onLogoutLearner,
}) => {
  const unlockedIdx = STAGE_SEQUENCE.findIndex((s) => s.id === unlockedStage);

  const stats = useMemo(() => {
    const allEvals: StageEvaluation[] = [];
    Object.values(learner.topicProgress || {}).forEach((prog) => {
      Object.values(prog.evaluations || {}).forEach((ev) => {
        if (ev) allEvals.push(ev);
      });
    });
    const completedStages = Object.values(activeProgress.evaluations || {}).filter(
      (ev) => ev && ev.passed
    ).length;
    const avgBand =
      allEvals.length > 0
        ? normalizeIeltsBand(
            allEvals.reduce((acc, ev) => acc + ev.scores.overallBand, 0) / allEvals.length
          ).toFixed(1)
        : '—';
    const mastery = evaluateAllTopicsBandMastery(learner, BUILTIN_TOPICS);
    return {
      completedStages,
      avgBand,
      masteredTypes: mastery.completedCount,
      totalTypes: mastery.totalCount,
    };
  }, [learner, activeProgress.evaluations]);

  const isViewingOlderStage = currentStage !== unlockedStage;

  return (
    <nav
      aria-label="Khung điều hướng & theo dõi tiến độ"
      className="rounded-3xl border border-teal-200 bg-white/95 p-3.5 sm:p-4 shadow-2xs space-y-3"
    >
      {/* Top Row: Learner Identity Pill + Quick Stats + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-teal-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-800 to-emerald-800 px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-white shadow-xs">
            <span className="truncate max-w-[260px] sm:max-w-none">
              {learner.fullName} ({learner.email})
            </span>
            <span className="text-teal-200" aria-hidden="true">
              •
            </span>
            <span className="font-mono tabular-nums text-amber-200">
              Band {(learner.currentBand ?? 6.0).toFixed(1)} → {learner.targetBand.toFixed(1)}
            </span>
          </div>

          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-800">
            Bài hoàn thành:{' '}
            <strong className="ml-1 font-mono tabular-nums text-teal-800">
              {stats.completedStages}
            </strong>
          </span>

          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-800">
            Điểm TB:{' '}
            <strong className="ml-1 font-mono tabular-nums text-violet-800">
              {stats.avgBand}
            </strong>{' '}
            <span className="ml-1 text-[11px] font-semibold text-slate-500">(Tham khảo)</span>
          </span>

          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
              stats.masteredTypes === stats.totalTypes
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            Đạt Band:{' '}
            <strong className="ml-1 font-mono tabular-nums">
              {stats.masteredTypes}/{stats.totalTypes} dạng
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isViewingOlderStage && (
            <button
              type="button"
              onClick={() => onSelectStage(unlockedStage)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-violet-800 cursor-pointer"
            >
              <ArrowUturnLeftIcon className="h-3.5 w-3.5" />
              <span>Quay lại bước hiện tại</span>
            </button>
          )}
          <button
            type="button"
            onClick={onLogoutLearner}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-800 transition hover:bg-rose-100 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Đăng xuất HV</span>
          </button>
        </div>
      </div>

      {/* Bottom Row: 10 Sequential Progress Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STAGE_SEQUENCE.map((stage, idx) => {
          const isUnlocked = idx <= unlockedIdx;
          const isPassed = idx < unlockedIdx;
          const isCurrent = stage.id === currentStage;

          return (
            <button
              key={stage.id}
              type="button"
              disabled={!isUnlocked}
              onClick={() => isUnlocked && onSelectStage(stage.id)}
              title={stage.fullTitle}
              className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                isCurrent
                  ? 'border-teal-700 bg-gradient-to-r from-teal-700 to-emerald-700 text-white shadow-xs cursor-pointer'
                  : isUnlocked
                    ? 'border-teal-200 bg-white text-slate-800 hover:-translate-y-0.5 hover:bg-teal-50 cursor-pointer'
                    : 'border-slate-200 bg-slate-100/70 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isPassed ? (
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              ) : !isUnlocked ? (
                <Lock className="h-3 w-3 shrink-0" />
              ) : null}
              <span>{stage.shortTitle}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
