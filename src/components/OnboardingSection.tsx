import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Info, UserPlus } from 'lucide-react';
import {
  IELTS_CURRENT_BANDS,
  getAllowedTargetBands,
  getBandStepRuleDescription,
  getBandTierProfile,
} from '../utils/bandRules';

interface OnboardingSectionProps {
  loading: boolean;
  onLoginSubmit: (data: {
    fullName: string;
    email: string;
    dob: string;
    currentBand: number;
    targetBand: number;
  }) => Promise<void>;
}

export const OnboardingSection: React.FC<OnboardingSectionProps> = ({
  loading,
  onLoginSubmit,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [currentBand, setCurrentBand] = useState(5.5);
  const [targetBand, setTargetBand] = useState(6.5);
  const [error, setError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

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

        <div className="relative overflow-hidden rounded-3xl border border-teal-200 bg-slate-900 shadow-xs lg:col-span-5">
          {!imgFailed ? (
            <img
              src="/src/assets/images/writing_task2_hero_1796215902798.jpg"
              alt="IELTS Writing Task 2 · Dạy Tiếng Anh Online · Zalo 0967234610 (Mr. Thái)"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-72 w-full object-cover object-center lg:h-full"
            />
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center bg-gradient-to-br from-teal-900 via-slate-900 to-indigo-950 p-8 pb-24 text-center">
              <BookOpenCheck className="h-12 w-12 text-teal-300" />
              <div className="mt-3 text-xl font-extrabold text-white">
                IELTS Writing Task 2
              </div>
              <div className="mt-1 text-sm font-medium text-teal-100">
                PEEL + Logical Thinking (A → B → C)
              </div>
            </div>
          )}

          {/* Measured bottom scrim for crisp contact typography */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent px-6 pb-5 pt-14 text-white">
            <div className="text-xs font-semibold tracking-wide text-teal-200">
              IELTS Writing Task 2 <span aria-hidden="true">·</span> Dạy Tiếng Anh Online
            </div>
            <div className="mt-1 text-lg font-extrabold tracking-tight text-white [text-wrap:balance]">
              Zalo <span className="font-mono tabular-nums text-amber-300">0967234610</span> (Mr. Thái)
            </div>
          </div>
        </div>
      </div>

      {/* Onboarding Form */}
      <div className="mx-auto w-full max-w-3xl">
        {/* Form Đăng nhập / Tạo hồ sơ mới */}
        <section className="flex flex-col justify-between rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs sm:p-8">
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
              </div>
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
      </div>
    </div>
  );
};
