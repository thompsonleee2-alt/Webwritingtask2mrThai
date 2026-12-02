import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Plus,
  ShieldAlert,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { IELTSTopic, TopicApproach } from '../types';
import { speakEnglish } from '../utils/audio';
import { useActiveSpeech } from '../hooks/useActiveSpeech';
import { getBandTierProfile } from '../utils/bandRules';

const TEMPLATE_PANEL_META: {
  key: 'intro' | 'body1' | 'body2' | 'conclusion';
  title: string;
  role: string;
  boxCls: string;
  badgeCls: string;
}[] = [
  {
    key: 'intro',
    title: '01 · Mở Bài (Introduction)',
    role: 'Paraphrase chủ đề học thuật + Nêu lập trường nhượng bộ rõ ràng',
    boxCls: 'border-teal-200 bg-teal-50/75',
    badgeCls: 'bg-teal-800 text-white',
  },
  {
    key: 'body1',
    title: '02 · Thân Bài 01 (Body 1)',
    role: 'Luận điểm P → Chuỗi nhân–quả A → B → C → Ví dụ → Link',
    boxCls: 'border-indigo-200 bg-indigo-50/70',
    badgeCls: 'bg-indigo-800 text-white',
  },
  {
    key: 'body2',
    title: '03 · Thân Bài 02 (Body 2)',
    role: 'Luận điểm đối trọng / củng cố → Cơ chế B → Hệ quả C → Ví dụ → Link',
    boxCls: 'border-purple-200 bg-purple-50/70',
    badgeCls: 'bg-purple-800 text-white',
  },
  {
    key: 'conclusion',
    title: '04 · Kết Luận (Conclusion)',
    role: 'Tái khẳng định lập trường & khuyến nghị tương lai (không thêm ý mới)',
    boxCls: 'border-amber-300 bg-amber-50/80',
    badgeCls: 'bg-amber-800 text-white',
  },
];

function renderHighlightedTemplate(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (!part.startsWith('[') || !part.endsWith(']')) {
      return <span key={idx}>{part}</span>;
    }
    const lower = part.toLowerCase();
    let chipClass = 'border-amber-300 bg-amber-100/95 text-amber-950';
    if (lower.includes('cause a')) {
      chipClass = 'border-teal-300 bg-teal-100/95 text-teal-950';
    } else if (lower.includes('mechanism b')) {
      chipClass = 'border-violet-300 bg-violet-100/95 text-violet-950';
    } else if (lower.includes('outcome c')) {
      chipClass = 'border-rose-300 bg-rose-100/95 text-rose-950';
    }
    return (
      <span
        key={idx}
        className={`mx-1 inline-flex items-center rounded-xl border px-2.5 py-0.5 font-sans text-[13px] font-extrabold tracking-tight align-baseline shadow-2xs ${chipClass}`}
      >
        {part}
      </span>
    );
  });
}

interface Stage00AProps {
  topics: IELTSTopic[];
  activeTopic: IELTSTopic;
  selectedApproach: TopicApproach;
  targetBand: number;
  isCompleted: boolean;
  onSelectTopic: (topicId: string) => void;
  onSelectApproach: (approachId: string) => void;
  onComplete00A: () => void;
  onGenerateCustomTopic: (promptEn: string) => Promise<void>;
}

export const Stage00A: React.FC<Stage00AProps> = ({
  topics,
  activeTopic,
  selectedApproach,
  targetBand,
  isCompleted,
  onSelectTopic,
  onSelectApproach,
  onComplete00A,
  onGenerateCustomTopic,
}) => {
  const tierProfile = getBandTierProfile(targetBand);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const activeSpeech = useActiveSpeech();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError('');
    if (customPrompt.trim().length < 20) {
      setGenError('Vui lòng nhập đầy đủ đề bài IELTS Writing Task 2 bằng tiếng Anh.');
      return;
    }
    setGenerating(true);
    try {
      await onGenerateCustomTopic(customPrompt.trim());
      setCustomPrompt('');
      setShowCustomForm(false);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Không thể tạo đề mới.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Tầng 1 & 2: Header Bar + Topic Selector + Academic Prompt Card */}
      <div className="rounded-3xl border border-teal-200 bg-white/95 p-5 sm:p-7 shadow-xs space-y-5">
        {/* Tầng 1: Title & Topic Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full bg-teal-100 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
              GIAI ĐOẠN NỀN TẢNG 01 • PHÂN TÍCH ĐỀ, HƯỚNG TIẾP CẬN &amp; DÀN Ý PEEL
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Phân Tích Đề Bài &amp; Thiết Kế Dàn Ý Tư Duy Nhân–Quả
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Chọn đề bài mẫu IELTS Task 2"
              value={activeTopic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              className="max-w-[310px] rounded-2xl border border-teal-300 bg-teal-50/70 px-3.5 py-2.5 text-sm font-bold text-teal-950 outline-none focus:border-teal-600 cursor-pointer"
            >
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.titleVi} ({topic.questionTypeVi})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowCustomForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-violet-300 bg-violet-50 px-4 py-2.5 text-xs font-extrabold text-violet-900 shadow-2xs transition hover:-translate-y-0.5 hover:bg-violet-100 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Nhập đề bài mới</span>
            </button>
          </div>
        </div>

        {/* Custom Topic Input Box */}
        {showCustomForm && (
          <form
            onSubmit={handleGenerate}
            className="space-y-3 rounded-2xl border-2 border-violet-200 bg-violet-50/80 p-5"
          >
            <label className="block text-sm font-bold text-indigo-950">
              Dán đề bài IELTS Writing Task 2 tiếng Anh để AI dựng trọn bộ Dàn ý PEEL + 30 Từ vựng theo Band:
            </label>
            <textarea
              rows={3}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Ví dụ: Some people think that governments should ban dangerous sports, while others think people should have freedom to choose..."
              className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-[15px] text-slate-900 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100"
            />
            {genError && <div className="text-sm font-semibold text-rose-800">{genError}</div>}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={generating}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-violet-800 disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{generating ? 'Đang khởi tạo bộ bài học...' : 'Tạo bộ bài học PEEL'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tầng 2: Thẻ Đề Bài Học Thuật (Newsreader Serif) */}
        <div className="rounded-2xl border-2 border-teal-300 bg-gradient-to-r from-teal-50/85 to-emerald-50/75 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
              Dạng bài: {activeTopic.questionTypeVi}
            </span>
            <span className="rounded-full border border-teal-200 bg-white px-3 py-0.5 text-xs font-extrabold text-teal-800">
              {activeTopic.categoryVi}
            </span>
          </div>

          <blockquote className="font-prompt text-xl sm:text-2xl font-semibold leading-relaxed text-slate-950">
            “{activeTopic.promptEn}”
          </blockquote>

          <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-4 py-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
              Dịch nghĩa đề bài chuẩn xác:{' '}
            </span>
            <span className="text-[15.5px] font-bold text-indigo-950">{activeTopic.promptVi}</span>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
            <div className="rounded-xl border border-teal-200 bg-white/90 p-3.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                Từ khóa trọng tâm cần Paraphrase
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeTopic.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 font-mono text-xs font-bold text-teal-950"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-rose-200 bg-white/90 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-rose-900">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Bẫy mất điểm thường gặp</span>
              </div>
              <ul className="mt-1.5 space-y-1 text-sm font-semibold text-slate-800">
                {activeTopic.pitfallsVi.map((pitfall, idx) => (
                  <li key={idx}>• {pitfall}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Tầng 3: Khối Chọn Hướng Tiếp Cận Dạng Bài */}
        <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/50 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
                Chọn Hướng Tiếp Cận Dạng Bài (Approach)
              </div>
              <p className="text-sm font-medium text-slate-700">
                Lập trường này sẽ đồng bộ thành dàn ý tiếng Việt và khung chấm điểm xuyên suốt Giai đoạn 01 → 05.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {activeTopic.approaches.map((app) => {
              const selected = app.id === selectedApproach.id;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => onSelectApproach(app.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition cursor-pointer ${
                    selected
                      ? 'bg-violet-800 text-white shadow-sm'
                      : 'border border-violet-200 bg-white text-violet-900 hover:bg-violet-100'
                  }`}
                >
                  {selected && <CheckCircle2 className="h-4 w-4 text-emerald-300" />}
                  <span>{app.titleVi}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-violet-200 bg-white p-4 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
              Tóm tắt mạch triển khai 4 đoạn đã chọn
            </div>
            <p className="text-[15.5px] font-bold text-indigo-950">{selectedApproach.stanceVi}</p>
            <p className="font-prompt text-[15px] italic text-slate-800">
              “{selectedApproach.stanceEn}”
            </p>
          </div>
        </div>
      </div>

      {/* Tầng 4: Dải Nhắc Nguyên Tắc PEEL + Logical Chain & Lưới Dàn Ý 2 Cột */}
      <div className="rounded-3xl border border-teal-200 bg-white/95 p-5 sm:p-7 shadow-xs space-y-4">
        <div className="rounded-2xl border border-amber-300 bg-amber-50/85 px-4 py-3 text-sm font-bold text-amber-950">
          <span className="font-extrabold uppercase tracking-wider">Nguyên tắc PEEL + Logical Chain: </span>
          (P) Tiền đề A → (E) Cơ chế A → B → (E) Bằng chứng thực tế → (L) Hệ quả tất yếu B → C
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Card 1: Mở bài */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <div className="text-base font-extrabold text-slate-900">01 · Mở bài (Introduction)</div>
            <div className="rounded-xl border border-purple-200/80 bg-purple-50/60 p-3 space-y-1.5">
              <span className="inline-block rounded-lg bg-purple-800 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                Hook &amp; Thesis
              </span>
              <p className="text-[15.5px] font-bold leading-relaxed text-indigo-950">
                {selectedApproach.introVi}
              </p>
            </div>
          </div>

          {/* Card 4: Kết luận */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <div className="text-base font-extrabold text-slate-900">04 · Kết luận (Conclusion)</div>
            <div className="rounded-xl border border-purple-200/80 bg-purple-50/60 p-3 space-y-1.5">
              <span className="inline-block rounded-lg bg-purple-800 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                Restate &amp; Final Thought
              </span>
              <p className="text-[15.5px] font-bold leading-relaxed text-indigo-950">
                {selectedApproach.conclusionVi}
              </p>
            </div>
          </div>

          {/* Card 2 & Card 3: Thân bài 01 & Thân bài 02 */}
          {[
            { title: '02 · Thân bài 01 (Body 1)', data: selectedApproach.body1 },
            { title: '03 · Thân bài 02 (Body 2)', data: selectedApproach.body2 },
          ].map(({ title, data }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
            >
              <div className="text-base font-extrabold text-slate-900">{title}</div>
              <div className="rounded-xl border border-purple-200/80 bg-purple-50/60 p-3 space-y-1">
                <span className="inline-block rounded-lg bg-purple-800 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  (P) Point — Tiền đề A
                </span>
                <p className="text-[15.5px] font-bold leading-relaxed text-indigo-950">
                  {data.pointVi}
                </p>
              </div>
              <div className="rounded-xl border border-purple-200/80 bg-purple-50/60 p-3 space-y-1">
                <span className="inline-block rounded-lg bg-purple-800 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  (E) Explain — Cơ chế A → B → C
                </span>
                <p className="text-[15px] font-bold leading-relaxed text-indigo-950">
                  {data.explainChain.causeA}
                </p>
                <p className="text-[15px] font-bold leading-relaxed text-indigo-950">
                  {data.explainChain.mechanismB}
                </p>
                <p className="text-[15px] font-bold leading-relaxed text-indigo-950">
                  {data.explainChain.outcomeC}
                </p>
              </div>
              <div className="rounded-xl border border-purple-200/80 bg-purple-50/60 p-3 space-y-1">
                <span className="inline-block rounded-lg bg-purple-800 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  (E) Example — Bằng chứng
                </span>
                <p className="text-[15px] font-bold leading-relaxed text-indigo-950">
                  {data.exampleVi}
                </p>
              </div>
              <div className="rounded-xl border border-purple-200/80 bg-purple-50/60 p-3 space-y-1">
                <span className="inline-block rounded-lg bg-purple-800 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  (L) Link — Hệ quả B → C
                </span>
                <p className="text-[15px] font-bold leading-relaxed text-indigo-950">
                  {data.linkVi}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tầng 5: Khung Template Học Thuật 2x2 Pastel (no-copy-zone) */}
      <div
        onCopy={(e) => e.preventDefault()}
        className="select-none rounded-3xl border-2 border-violet-200 bg-gradient-to-br from-violet-50/80 via-white to-teal-50/80 p-5 sm:p-7 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-violet-200 bg-white text-violet-800">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-flex rounded-full border border-violet-200 bg-white px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-900">
                Khung Template Học Thuật · Band {targetBand.toFixed(1)} ({tierProfile.titleVi})
              </span>
              <h3 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
                Cấu Trúc Tham Chiếu 4 Đoạn Chuẩn Band {targetBand.toFixed(1)}
              </h3>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-900">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Khung học tập (Khóa sao chép)</span>
          </span>
        </div>

        <div className="rounded-2xl border border-teal-200 bg-white/90 px-4 py-3 text-sm font-medium text-slate-800">
          <strong className="text-teal-900">Chuẩn ngữ pháp &amp; từ vựng Band {targetBand.toFixed(1)}: </strong>
          {tierProfile.grammarNoteVi} ({tierProfile.vocabCount} mục từ vựng sẽ mở ở Giai đoạn Nền tảng 02).
        </div>

        {/* 2x2 Pastel Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {TEMPLATE_PANEL_META.map((panel) => (
            <div
              key={panel.key}
              className={`flex flex-col justify-between rounded-2xl border-2 p-5 shadow-2xs ${panel.boxCls}`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-xl px-3 py-1 text-xs font-extrabold ${panel.badgeCls}`}
                  >
                    {panel.title}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(() => {
                      const ukKey = `tpl-${panel.key}-en-GB`;
                      const usKey = `tpl-${panel.key}-en-US`;
                      const isUk = activeSpeech.key === ukKey;
                      const isUs = activeSpeech.key === usKey;
                      return (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              speakEnglish(
                                selectedApproach.templateFrames[panel.key].replace(/[\[\]]/g, ''),
                                'en-GB',
                                undefined,
                                undefined,
                                0.85,
                                ukKey
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                              isUk
                                ? 'border-teal-700 bg-teal-700 text-white shadow-xs ring-2 ring-teal-200 animate-pulse'
                                : 'border-teal-200 bg-white text-teal-800 hover:bg-teal-50'
                            }`}
                          >
                            <Volume2 className="h-3 w-3" /> {isUk ? 'Đang đọc UK...' : 'UK'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              speakEnglish(
                                selectedApproach.templateFrames[panel.key].replace(/[\[\]]/g, ''),
                                'en-US',
                                undefined,
                                undefined,
                                0.85,
                                usKey
                              )
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                              isUs
                                ? 'border-violet-700 bg-violet-700 text-white shadow-xs ring-2 ring-violet-200 animate-pulse'
                                : 'border-violet-200 bg-white text-violet-800 hover:bg-violet-50'
                            }`}
                          >
                            <Volume2 className="h-3 w-3" /> {isUs ? 'Đang đọc US...' : 'US'}
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>
                <div className="mt-3 rounded-xl border border-white bg-white/95 p-4 font-prompt text-[17.5px] font-medium leading-[1.85] text-slate-950">
                  {renderHighlightedTemplate(selectedApproach.templateFrames[panel.key])}
                </div>
              </div>
              <p className="mt-3 text-xs font-bold text-indigo-950">→ {panel.role}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-violet-200/70 pt-5">
          <div className="text-sm font-semibold text-slate-800">
            {isCompleted
              ? 'Bạn đã hoàn tất Nền tảng 01 cho chủ đề này. Có thể chuyển sang Giai đoạn Nền tảng 02 bất cứ lúc nào.'
              : 'Sau khi nắm vững dàn ý PEEL và khung cấu trúc theo Band, xác nhận để chuyển sang Nền tảng 02: Nạp từ vựng & Flashcards.'}
          </div>
          <button
            type="button"
            onClick={onComplete00A}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-800 cursor-pointer"
          >
            <span>
              {isCompleted
                ? 'Đi tới Nền tảng 02: Từ vựng 100%'
                : 'Hoàn tất Nền tảng 01 → Mở khóa Nền tảng 02'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
