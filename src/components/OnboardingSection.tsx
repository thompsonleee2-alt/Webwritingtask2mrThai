import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowRight, BookOpenCheck, CheckCircle2, Cloud, Info, Sparkles, UserPlus, Users } from 'lucide-react';
import type { QuickLearnerSummary, StageId } from '../types';
import {
  IELTS_CURRENT_BANDS,
  getAllowedTargetBands,
  getBandStepRuleDescription,
  getBandTierProfile,
} from '../utils/bandRules';

interface OnboardingSectionProps {
  quickLearners: QuickLearnerSummary[];
  loading: boolean;
  firebaseUser: User | null;
  onGoogleConnect: () => Promise<User | null>;
  onGoogleDisconnect: () => Promise<void>;
  onLoginSubmit: (data: {
    fullName: string;
    email: string;
    dob: string;
    currentBand: number;
    targetBand: number;
  }) => Promise<void>;
  onQuickReLogin: (learnerId: string) => Promise<void>;
  onLoadDemo: () => Promise<void>;
}

const STAGE_LABEL_MAP: Record<StageId, string> = {
  '00A': 'Nền tảng 01 · Phân tích đề',
  '00B': 'Nền tảng 02 · Từ vựng & Flashcards',
  '01': '01 · Dịch Mở bài',
  '02': '02 · Dịch Thân bài 01',
  '03': '03 · Dịch Thân bài 02',
  '04': '04 · Dịch Kết luận',
  '05': '05 · Dịch Cả bài',
  '06': '06 · Tự viết độc lập',
  '07': '07 · Báo cáo cải thiện',
  '08': '08 · Ôn tập & Lên Band',
};

export const OnboardingSection: React.FC<OnboardingSectionProps> = ({
  quickLearners,
  loading,
  firebaseUser,
  onGoogleConnect,
  onGoogleDisconnect,
  onLoginSubmit,
  onQuickReLogin,
  onLoadDemo,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [currentBand, setCurrentBand] = useState(5.5);
  const [targetBand, setTargetBand] = useState(6.5);
  const [error, setError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (firebaseUser) {
      if (!fullName && firebaseUser.displayName) {
        setFullName(firebaseUser.displayName);
      }
      if (!email && firebaseUser.email) {
        setEmail(firebaseUser.email);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser?.uid]);

  const allowedTargetBands = useMemo(() => getAllowedTargetBands(currentBand), [currentBand]);
  const tierProfile = useMemo(() => getBandTierProfile(targetBand), [targetBand]);
  const stepRuleText = useMemo(() => getBandStepRuleDescription(currentBand), [currentBand]);

  const handleSelectCurrentBand = (band: number) => {
    setCurrentBand(band);
    const allowed = getAllowedTargetBands(band);
    if (!allowed.includes(targetBand)) {
      setTargetBand(allowed[allowed.length - 1] ?? Math.min(9.0, band + 0.5));
    }
  };

  const handleFillSampleLogin = () => {
    setError('');
    setFullName('Phạm Gia Bảo');
    setEmail('giabao.ielts@gmail.com');
    setDob('2003-08-15');
    setCurrentBand(5.5);
    setTargetBand(7.0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !dob.trim()) {
      setError('Vui lòng điền đầy đủ Họ tên, Gmail và Ngày sinh.');
      return;
    }
    try {
      await onLoginSubmit({ fullName, email, dob, currentBand, targetBand });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tạo hồ sơ học viên.');
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-8 sm:px-6 animate-fade-slide-up">
      {/* Editorial Hero Split */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-3xl border border-teal-200 bg-white/95 p-7 shadow-xs lg:col-span-7 sm:p-9">
          <div className="space-y-4">
            <span className="inline-flex items-center rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
              Phương pháp PEEL + Logical Thinking (A → B → C) · Giáo viên/người sở hữu Lê Quốc Thái
            </span>
            <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
              Làm chủ IELTS Writing Task 2 theo lộ trình tư duy từng bước
            </h1>
            <p className="max-w-2xl text-base font-medium leading-relaxed text-slate-800">
              Hệ thống dẫn dắt tuần tự từ phân tích đề, ghi chép từ vựng, ôn Flashcards giọng Anh–Mỹ rõ chậm,
              kiểm tra đạt 100%, đến dịch từng đoạn và tự viết độc lập với ngưỡng kiểm duyệt Band &gt; 6.0 ở cả 4 tiêu chí.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 border-t border-teal-100 pt-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
              <div className="font-mono text-sm font-bold text-teal-800">Nền tảng 01 → 02</div>
              <div className="mt-1 text-sm font-medium text-slate-800">
                Phân tích PEEL &amp; Thuộc 100% Collocations
              </div>
            </div>
            <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4">
              <div className="font-mono text-sm font-bold text-violet-800">01 → 06</div>
              <div className="mt-1 text-sm font-medium text-slate-800">
                Dịch đoạn đến Tự viết · Chặn dán (Paste)
              </div>
            </div>
            <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4">
              <div className="font-mono text-sm font-bold text-amber-800">Giai đoạn 07</div>
              <div className="mt-1 text-sm font-medium text-slate-800">
                Biểu đồ tiến bộ &amp; 2 Bảng sửa Band 7.5+
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-violet-200 bg-violet-50 shadow-xs lg:col-span-5">
          {!imgFailed ? (
            <img
              src="/src/assets/images/studio_welcome_banner_1796174462434.jpg"
              alt="Không gian luyện viết IELTS Writing Task 2 Guided Studio"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-64 w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-teal-50 via-[#FFFDF9] to-violet-50 p-8 text-center">
              <BookOpenCheck className="h-12 w-12 text-teal-700" />
              <div className="mt-3 text-xl font-extrabold text-slate-900">
                IELTS Writing Task 2 Guided Studio
              </div>
              <div className="mt-1 text-sm font-medium text-slate-700">
                PEEL + Logical Thinking (A → B → C)
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Onboarding Form + Quick Re-Login Cards */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Form Đăng nhập / Tạo hồ sơ mới */}
        <section className="flex flex-col justify-between rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs lg:col-span-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
                  Bản để đăng nhập &amp; thực hành thật
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                  Đăng Nhập / Tạo Hồ Sơ Học Viên
                </h2>
                <p className="mt-1 text-sm font-medium text-slate-600">
                  Nhập Gmail cá nhân để tự học từ đầu (hoặc quay lại đúng bài đang làm).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleFillSampleLogin}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-900 transition hover:bg-teal-100 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="h-3.5 w-3.5 text-teal-700" />
                  <span>Điền mẫu đăng nhập</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={onLoadDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 shadow-xs transition hover:-translate-y-0.5 hover:bg-amber-100 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                  <span>Xem bản Demo (Đã điền 01 → 08)</span>
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
              {firebaseUser ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-teal-900">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    <span>
                      Đã liên kết Google Đám mây: {firebaseUser.email} (Đồng bộ tự động về Giáo viên &amp; Google Sheet)
                    </span>
                  </span>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={onGoogleDisconnect}
                    className="rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
                  >
                    Đổi tài khoản Google
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-medium text-slate-700">
                    <span className="font-bold text-teal-900">Đồng bộ Đám mây Firebase:</span> Kết nối tài khoản Google để bài viết &amp; tiến độ đồng bộ tức thì với Giáo viên ở mọi thiết bị.
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={async () => {
                      setError('');
                      try {
                        await onGoogleConnect();
                      } catch (err) {
                        setError(
                          err instanceof Error ? err.message : 'Không thể kết nối tài khoản Google.'
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-teal-300 px-3.5 py-2 text-xs font-bold text-teal-900 shadow-xs hover:bg-teal-100 disabled:opacity-60 cursor-pointer shrink-0"
                  >
                    <Cloud className="h-3.5 w-3.5 text-teal-700" />
                    <span>Kết nối Google trước</span>
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <div>
                <label className="block text-sm font-bold text-indigo-950" htmlFor="learner-name">
                  Họ và tên
                </label>
                <input
                  id="learner-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Phạm Gia Bảo"
                  className="mt-1.5 w-full rounded-2xl border border-teal-200 bg-[#FFFDF9] px-4 py-3 text-[15px] font-medium text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-bold text-indigo-950" htmlFor="learner-email">
                    Gmail
                  </label>
                  <input
                    id="learner-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tenban@gmail.com"
                    className="mt-1.5 w-full rounded-2xl border border-teal-200 bg-[#FFFDF9] px-4 py-3 text-[15px] font-medium text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-indigo-950" htmlFor="learner-dob">
                    Ngày sinh
                  </label>
                  <input
                    id="learner-dob"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-teal-200 bg-[#FFFDF9] px-4 py-3 text-[15px] font-mono font-medium text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-indigo-950">
                  1. Band điểm Writing Task 2 hiện tại của bạn (theo thang 0.5 IELTS)
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {IELTS_CURRENT_BANDS.map((band) => (
                    <button
                      key={band}
                      type="button"
                      onClick={() => handleSelectCurrentBand(band)}
                      className={`rounded-xl px-3.5 py-2 font-mono text-sm font-bold transition hover:-translate-y-0.5 cursor-pointer ${
                        currentBand === band
                          ? 'bg-violet-700 text-white shadow-sm'
                          : 'border border-violet-200 bg-violet-50 text-violet-900 hover:bg-violet-100'
                      }`}
                    >
                      {band.toFixed(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-indigo-950">
                  2. Band điểm mong muốn cho chặng này
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {allowedTargetBands.map((band) => (
                    <button
                      key={band}
                      type="button"
                      onClick={() => setTargetBand(band)}
                      className={`rounded-xl px-4 py-2.5 font-mono text-sm font-bold transition hover:-translate-y-0.5 cursor-pointer ${
                        targetBand === band
                          ? 'bg-teal-700 text-white shadow-sm'
                          : 'border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                      }`}
                    >
                      Band {band.toFixed(1)}
                    </button>
                  ))}
                </div>

                {/* Clear Guidance Box explaining Band Cap + Lexical & Grammar Tier */}
                <div className="mt-3 space-y-2 rounded-2xl border border-amber-300 bg-amber-50/85 p-4 text-[13px] leading-relaxed text-indigo-950">
                  <div className="flex items-start gap-2 font-bold text-amber-950">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>{stepRuleText}</span>
                  </div>
                  <div className="border-t border-amber-200 pt-2">
                    <div className="font-extrabold text-teal-900">
                      {tierProfile.titleVi} · {tierProfile.vocabCount} từ vựng/collocations
                    </div>
                    <div className="mt-1 font-medium text-slate-800">
                      • <strong>Từ vựng (Lexical):</strong> {tierProfile.lexicalNoteVi}
                    </div>
                    <div className="mt-0.5 font-medium text-slate-800">
                      • <strong>Cấu trúc câu (Grammar):</strong> {tierProfile.grammarNoteVi}
                    </div>
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-2xl border border-rose-300 bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-900">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>{loading ? 'Đang kết nối hồ sơ...' : 'Đăng nhập / Tạo hồ sơ học tập'}</span>
              </button>
            </form>
          </div>
        </section>

        {/* Danh sách thẻ Đăng nhập nhanh lại các tài khoản đã học */}
        <section className="flex flex-col rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs lg:col-span-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-800">
                Truy cập nhanh 1 chạm
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                Bản Demo Đầy Đủ &amp; Tài Khoản Đăng Nhập
              </h2>
              <p className="mt-1 text-sm font-medium text-slate-600">
                Chọn <strong>Hồ sơ Demo</strong> để xem bài đã điền trọn vẹn 01 → 08, hoặc chọn tài khoản học viên để thực hành đăng nhập trực tiếp.
              </p>
            </div>
            <Users className="h-6 w-6 text-violet-700 shrink-0" />
          </div>

          <div className="mt-6 flex-1 space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
            {quickLearners.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/50 p-8 text-center text-sm font-medium text-slate-600">
                Chưa có tài khoản học viên nào. Hãy tạo hồ sơ mới hoặc nhấn “Xem bản Demo”.
              </div>
            ) : (
              quickLearners.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={loading}
                  onClick={() => onQuickReLogin(item.id)}
                  className={`group flex w-full items-center justify-between gap-4 rounded-2xl border p-4.5 text-left shadow-xs transition hover:-translate-y-0.5 cursor-pointer ${
                    item.isDemo
                      ? 'border-amber-300 bg-amber-50/55 hover:border-amber-400 hover:bg-amber-50'
                      : 'border-violet-200 bg-[#FFFDF9] hover:border-violet-400 hover:bg-violet-50/70'
                  }`}
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-base font-extrabold text-slate-900">
                        {item.fullName}
                      </span>
                      {item.isDemo ? (
                        <span className="rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-900">
                          Bản Demo · Đã điền đủ 01 → 08
                        </span>
                      ) : item.highestStage === '00A' ? (
                        <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-teal-800">
                          Tài khoản mới · Bắt đầu từ đầu
                        </span>
                      ) : (
                        <span className="rounded-full border border-violet-200 bg-violet-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-violet-900">
                          Tài khoản đang học
                        </span>
                      )}
                    </div>
                    <div className="truncate text-sm font-medium text-slate-700">
                      <span className="font-mono text-xs font-bold text-slate-800">{item.email}</span> ·{' '}
                      <span className="font-mono tabular-nums font-bold text-teal-800">
                        Band {(item.currentBand ?? 6.0).toFixed(1)} → {item.targetBand.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-violet-800">
                        {STAGE_LABEL_MAP[item.highestStage]}
                      </span>
                      {typeof item.latestOverallBand === 'number' && (
                        <span className="rounded-full border border-emerald-300 bg-emerald-100/80 px-2.5 py-0.5 font-mono tabular-nums text-emerald-800">
                          Điểm gần nhất: {item.latestOverallBand.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-violet-700" />
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
