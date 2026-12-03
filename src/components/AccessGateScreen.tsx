import React from 'react';
import {
  Clock,
  Hourglass,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import type { LearnerAccessStatus, LearnerProfile } from '../types';
import { formatAccessDateDDMMYYYY } from '../utils/accessControl';

interface AccessGateScreenProps {
  learner: LearnerProfile;
  effectiveStatus: Exclude<LearnerAccessStatus, 'active'>;
  checking: boolean;
  lastCheckMessage?: string;
  onCheckAccessNow: () => Promise<void>;
  onLogoutLearner: () => void;
}

export const AccessGateScreen: React.FC<AccessGateScreenProps> = ({
  learner,
  effectiveStatus,
  checking,
  lastCheckMessage,
  onCheckAccessNow,
  onLogoutLearner,
}) => {
  const formattedExpiry = formatAccessDateDDMMYYYY(learner.expiresAt);

  const badgeConfig =
    effectiveStatus === 'pending'
      ? {
          classes: 'bg-amber-100 border-amber-300 text-amber-900',
          label: '⏳ Chờ giáo viên xác nhận',
          title: 'Hồ sơ đang chờ kích hoạt quyền học',
          message:
            'Hồ sơ của bạn đã gửi tới giáo viên Lê Quốc Thái — Vui lòng chờ giáo viên xác nhận kích hoạt hoặc cấp gói thời hạn (1 – 12 tháng)',
          icon: <Clock className="h-7 w-7 text-amber-700" />,
          cardBorder: 'border-amber-300',
          iconBg: 'bg-amber-100 border-amber-200',
        }
      : effectiveStatus === 'expired'
        ? {
            classes: 'bg-violet-100 border-violet-300 text-violet-900',
            label: `⌛ Hết hạn ${formattedExpiry || 'gói học'} — Cần gia hạn`,
            title: 'Gói quyền truy cập của bạn đã hết hạn',
            message:
              'Gói quyền truy cập của bạn đã hết hạn — Vui lòng liên hệ giáo viên Lê Quốc Thái để gia hạn thêm (1 – 12 tháng)',
            icon: <Hourglass className="h-7 w-7 text-violet-700" />,
            cardBorder: 'border-violet-300',
            iconBg: 'bg-violet-100 border-violet-200',
          }
        : {
            classes: 'bg-rose-100 border-rose-300 text-rose-900',
            label: '🔒 Đã khóa (Locked)',
            title: 'Tài khoản học tập đang tạm khóa',
            message:
              'Tài khoản của bạn hiện đang tạm khóa bởi giáo viên Lê Quốc Thái. Vui lòng liên hệ giáo viên để được kiểm tra và mở khóa lại quyền truy cập.',
            icon: <Lock className="h-7 w-7 text-rose-700" />,
            cardBorder: 'border-rose-300',
            iconBg: 'bg-rose-100 border-rose-200',
          };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 animate-fade-slide-up">
      <div
        className={`rounded-3xl border-2 ${badgeConfig.cardBorder} bg-white/95 p-7 shadow-sm sm:p-9 space-y-6`}
      >
        {/* Top Icon + Status Badge */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border ${badgeConfig.iconBg}`}
            >
              {badgeConfig.icon}
            </div>
            <div>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-extrabold ${badgeConfig.classes}`}
              >
                {badgeConfig.label}
              </span>
              <h1 className="mt-2 text-2xl font-extrabold text-slate-900">{badgeConfig.title}</h1>
            </div>
          </div>
        </div>

        {/* Main Notice Message */}
        <div className="rounded-2xl border border-slate-200 bg-[#FFFDF9] p-5 text-[15px] font-semibold leading-relaxed text-slate-900">
          {badgeConfig.message}
        </div>

        {/* Learner Summary Strip */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-teal-200/80 bg-teal-50/50 p-4 text-sm sm:grid-cols-3">
          <div>
            <div className="text-xs font-bold text-slate-500">Học viên</div>
            <div className="mt-0.5 font-extrabold text-slate-900 truncate">{learner.fullName}</div>
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500">Gmail</div>
            <div className="mt-0.5 font-semibold text-slate-800 truncate">{learner.email}</div>
          </div>
          <div>
            <div className="text-xs font-bold text-slate-500">Lộ trình &amp; Thời hạn</div>
            <div className="mt-0.5 font-mono tabular-nums font-extrabold text-teal-800">
              Band {(learner.currentBand ?? 5.5).toFixed(1)} → {learner.targetBand.toFixed(1)}
              {formattedExpiry ? ` · ${formattedExpiry}` : ''}
            </div>
          </div>
        </div>

        {/* Contact Box */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 to-emerald-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5 shrink-0 text-teal-700" />
            <div className="text-sm font-semibold text-slate-800">
              Liên hệ giáo viên: <strong className="text-teal-900">Lê Quốc Thái (Mr. Thái)</strong>{' '}
              · Zalo <span className="font-mono font-extrabold text-teal-900">0967234610</span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <ShieldAlert className="h-3.5 w-3.5 text-teal-700" />
            <span>Tự động kiểm tra mỗi 10 giây</span>
          </span>
        </div>

        {lastCheckMessage && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700">
            {lastCheckMessage}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={checking}
            onClick={() => void onCheckAccessNow()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:from-teal-800 hover:to-emerald-800 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
            <span>
              {checking ? 'Đang kiểm tra quyền truy cập...' : '↻ Kiểm tra quyền truy cập ngay'}
            </span>
          </button>

          <button
            type="button"
            onClick={onLogoutLearner}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-800 transition hover:bg-rose-100 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Đăng xuất / Đổi tài khoản</span>
          </button>
        </div>
      </div>
    </div>
  );
};
