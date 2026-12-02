import React from 'react';
import { CloudCheck, Loader2, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import type { LearnerProfile, OwnerSessionInfo } from '../types';

interface HeaderProps {
  learner: LearnerProfile | null;
  owner: OwnerSessionInfo | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onLogoutLearner: () => void;
  onOpenOwnerModal: () => void;
  onLogoutOwner: () => void;
  onToggleOwnerPortal: () => void;
  showOwnerPortal: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  learner,
  owner,
  syncStatus,
  onLogoutLearner,
  onOpenOwnerModal,
  onLogoutOwner,
  onToggleOwnerPortal,
  showOwnerPortal,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-teal-200/80 bg-[#FFFDF9]/90 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand Zone */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-sm">
            <span className="text-lg font-extrabold tracking-tight">T2</span>
          </div>
          <div className="min-w-0">
            <div className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
              trainers-for-writing-task-02
            </div>
            <div className="hidden items-center gap-2 text-xs font-semibold text-slate-600 sm:flex">
              <span>IELTS Writing Task 2 Guided Studio</span>
              <span aria-hidden="true">·</span>
              <span className="text-teal-700">PEEL + Logical Thinking (A → B → C)</span>
            </div>
          </div>
        </div>

        {/* Sync Status & Reference Disclaimer */}
        <div className="hidden items-center gap-3 lg:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100/80 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-emerald-800">
            {syncStatus === 'syncing' ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Đang đồng bộ</span>
              </>
            ) : (
              <>
                <CloudCheck className="h-3.5 w-3.5" />
                <span>Auto-Sync Active</span>
              </>
            )}
          </span>
          <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
            Điểm số trên chỉ mang tính tham khảo
          </span>
        </div>

        {/* Learner & Owner Auth Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {learner && (
            <div className="hidden items-center gap-2.5 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-xs md:flex">
              <UserCheck className="h-4 w-4 text-teal-700 shrink-0" />
              <span className="max-w-[150px] truncate font-bold text-slate-900">
                {learner.fullName}
              </span>
              <span className="text-teal-400" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums font-bold text-teal-800">
                {(learner.currentBand ?? 6.0).toFixed(1)} → {learner.targetBand.toFixed(1)}
              </span>
            </div>
          )}

          {learner && (
            <button
              type="button"
              onClick={onLogoutLearner}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:-translate-y-0.5 hover:border-teal-400 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Đăng xuất Học viên</span>
            </button>
          )}

          {owner ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleOwnerPortal}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  showOwnerPortal
                    ? 'bg-violet-700 text-white shadow-sm'
                    : 'border border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{showOwnerPortal ? 'Quay lại Luyện viết' : 'Cổng Chính chủ'}</span>
              </button>
              <button
                type="button"
                onClick={onLogoutOwner}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-800 transition hover:-translate-y-0.5 hover:bg-rose-200/70 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Đăng xuất Chính chủ</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenOwnerModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-bold text-violet-800 shadow-xs transition hover:-translate-y-0.5 hover:bg-violet-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Chính chủ</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile notice row */}
      <div className="flex items-center justify-between border-t border-teal-100 px-4 py-1.5 text-xs lg:hidden">
        <span className="font-bold text-teal-800">
          {syncStatus === 'syncing' ? 'Đang đồng bộ...' : 'Auto-Sync Active'}
        </span>
        <span className="font-semibold text-amber-800">Điểm số trên chỉ mang tính tham khảo</span>
      </div>
    </header>
  );
};
