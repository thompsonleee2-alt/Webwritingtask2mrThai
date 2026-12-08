import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Loader2,
  Printer,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type {
  IELTSTopic,
  LearnerProfile,
  Stage07Report,
  StageEvaluation,
  WritingStageId,
} from '../types';
import { normalizeIeltsBand, roundToIeltsHalfStep } from '../utils/bandRules';
import { runAiJob } from '../utils/safeFetch';

interface Stage07ReportViewProps {
  learner: LearnerProfile;
  topic: IELTSTopic;
  evaluations: Partial<Record<WritingStageId, StageEvaluation>>;
  evaluationHistory: StageEvaluation[];
  report?: Stage07Report;
  onReportGenerated: (report: Stage07Report) => void;
  onGoStage08: () => void;
  onRestartCurrentTopic: () => void;
  onGoNewTopic: () => void;
}

const ORDERED_WRITING_STAGES: WritingStageId[] = ['01', '02', '03', '04', '05', '06'];

export const Stage07ReportView: React.FC<Stage07ReportViewProps> = ({
  learner,
  topic,
  evaluations,
  evaluationHistory,
  report,
  onReportGenerated,
  onGoStage08,
  onRestartCurrentTopic,
  onGoNewTopic,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const targetBandNormalized = normalizeIeltsBand(learner.targetBand);
  const passRuleLabel =
    targetBandNormalized < 6.0 ? `≥ ${targetBandNormalized.toFixed(1)}` : '≥ 6.0';

  const stageSeries = useMemo(() => {
    return ORDERED_WRITING_STAGES.map((id) => ({
      stageId: id,
      eval: evaluations[id],
    }));
  }, [evaluations]);

  const completedSeries = useMemo(
    () => stageSeries.filter((item): item is { stageId: WritingStageId; eval: StageEvaluation } => Boolean(item.eval)),
    [stageSeries]
  );

  const guidedAvgBand = useMemo(() => {
    const guided = (['01', '02', '03', '04', '05'] as WritingStageId[])
      .map((id) => evaluations[id])
      .filter((ev): ev is StageEvaluation => Boolean(ev));
    if (guided.length === 0) return null;
    const rawAvg = guided.reduce((acc, ev) => acc + ev.scores.overallBand, 0) / guided.length;
    return normalizeIeltsBand(rawAvg);
  }, [evaluations]);

  const stage06Eval = evaluations['06'];
  const firstEval = completedSeries[0]?.eval;
  const latestEval = completedSeries[completedSeries.length - 1]?.eval;

  const improvementDelta = useMemo(() => {
    if (stage06Eval && guidedAvgBand !== null) {
      return roundToIeltsHalfStep(normalizeIeltsBand(stage06Eval.scores.overallBand) - guidedAvgBand);
    }
    if (firstEval && latestEval && completedSeries.length > 1) {
      return roundToIeltsHalfStep(
        normalizeIeltsBand(latestEval.scores.overallBand) - normalizeIeltsBand(firstEval.scores.overallBand)
      );
    }
    return 0;
  }, [stage06Eval, guidedAvgBand, firstEval, latestEval, completedSeries.length]);

  const handleGenerateReport = async () => {
    setError('');
    const allToSend = completedSeries.map((s) => s.eval);
    if (allToSend.length === 0 && evaluationHistory.length === 0) {
      setError('Chưa có bài nộp nào ở Giai đoạn 01–06 để tổng hợp báo cáo.');
      return;
    }

    setLoading(true);
    try {
      const data = await runAiJob<{ report?: Stage07Report; error?: string }>(
        '/api/ai/generate-report',
        {
          learnerName: learner.fullName,
          targetBand: learner.targetBand,
          topicTitleVi: topic.titleVi,
          promptEn: topic.promptEn,
          evaluations: allToSend.length > 0 ? allToSend : evaluationHistory,
        },
        'Không thể tổng hợp báo cáo Giai đoạn 07.'
      );
      if (!data.report) {
        throw new Error(data.error || 'Không thể tổng hợp báo cáo Giai đoạn 07.');
      }
      onReportGenerated(data.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi khi tạo báo cáo.');
    } finally {
      setLoading(false);
    }
  };

  const aggregatedErrors = useMemo(() => {
    const rows: {
      stt: number;
      stageLabel: string;
      errorCategory: string;
      studentQuote: string;
      rootCauseVi: string;
      band75Sentence: string;
      improvementPrincipleVi: string;
    }[] = [];
    let counter = 1;
    completedSeries.forEach(({ stageId, eval: ev }) => {
      ev.errors.forEach((err) => {
        rows.push({
          stt: counter++,
          stageLabel: `Giai đoạn ${stageId}`,
          errorCategory: err.errorGroup,
          studentQuote: err.wrongQuote,
          rootCauseVi: err.explanationVi,
          band75Sentence: err.correctedBand75,
          improvementPrincipleVi: err.improvementPrincipleVi,
        });
      });
    });
    return rows;
  }, [completedSeries]);

  const table1Rows =
    report?.table1Errors ||
    aggregatedErrors.map((r) => ({
      stt: r.stt,
      stageLabel: r.stageLabel,
      errorCategory: r.errorCategory,
      studentQuote: r.studentQuote,
      rootCauseVi: r.rootCauseVi,
    }));

  const table2Rows =
    report?.table2Upgrades ||
    aggregatedErrors.map((r) => ({
      stt: r.stt,
      originalSentence: r.studentQuote,
      band75Sentence: r.band75Sentence,
      improvementPrincipleVi: r.improvementPrincipleVi,
    }));

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Header Summary Card */}
      <div className="rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
              <Award className="h-3.5 w-3.5" />
              <span>GIAI ĐOẠN 07 • BÁO CÁO ĐÁNH GIÁ CẢI THIỆN TOÀN DIỆN</span>
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Tổng Kết Lộ Trình PEEL &amp; Đối Chiếu Nâng Cấp Band {targetBandNormalized.toFixed(1)}
            </h2>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              Học viên: {learner.fullName} · Band {(learner.currentBand ?? 6.0).toFixed(1)} → Mục tiêu{' '}
              {learner.targetBand.toFixed(1)} · Điểm số trên chỉ mang tính tham khảo
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <button
              type="button"
              disabled={loading}
              onClick={handleGenerateReport}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-800 disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              <span>{report ? 'Cập nhật lại phân tích AI' : 'Tổng hợp Báo cáo AI chuyên sâu'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-[#FFFDF9] px-4 py-2.5 text-xs font-bold text-teal-800 hover:bg-teal-50 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>In / Lưu PDF</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-300 bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-900">
            {error}
          </div>
        )}

        {/* BLOCK 1: 3 Overview KPI Cards */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/85 p-5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
              TB Giai Đoạn Dịch Hướng Dẫn (01–05)
            </div>
            <div className="mt-2 font-mono tabular-nums text-3xl font-extrabold text-slate-900">
              {guidedAvgBand !== null ? guidedAvgBand.toFixed(1) : '—'}
            </div>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-violet-50/75 p-5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
              Bài Tự Viết Độc Lập (Giai Đoạn 06)
            </div>
            <div className="mt-2 font-mono tabular-nums text-3xl font-extrabold text-violet-950">
              {stage06Eval ? normalizeIeltsBand(stage06Eval.scores.overallBand).toFixed(1) : '—'}
            </div>
          </div>

          <div
            className={`rounded-2xl border p-5 ${
              improvementDelta >= 0
                ? 'border-emerald-300 bg-emerald-100/80'
                : 'border-amber-300 bg-amber-50'
            }`}
          >
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-950">
              Biên Độ Cải Thiện
            </div>
            <div className="mt-2 font-mono tabular-nums text-3xl font-extrabold text-emerald-900">
              {improvementDelta >= 0 ? `+${improvementDelta.toFixed(1)}` : improvementDelta.toFixed(1)} Band
            </div>
          </div>
        </div>
      </div>

      {/* BLOCK 2: 2-Column Visualization (Bar Chart 01->06 + 4 Criteria Before->After) */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Biểu Đồ Cột Tiến Bộ 6 Giai Đoạn (01 → 06)
              </h3>
              <p className="text-sm font-medium text-slate-600">
                Cột đạt chuẩn ({passRuleLabel}) hiển thị dải xanh ngọc kèm nhãn điểm trên đỉnh cột
              </p>
            </div>
            <BarChart3 className="h-5 w-5 text-teal-700" />
          </div>

          <div className="mt-6 grid grid-cols-6 items-end gap-3 h-52 rounded-2xl border border-teal-100 bg-[#FFFDF9] px-4 pt-8 pb-4">
            {stageSeries.map(({ stageId, eval: ev }) => {
              const score = ev?.scores.overallBand ?? 0;
              const heightPct = score > 0 ? Math.max(18, Math.round((score / 9.0) * 100)) : 8;
              const passed = Boolean(ev?.passed);
              return (
                <div key={stageId} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="font-mono tabular-nums text-xs font-extrabold text-slate-900">
                    {score > 0 ? score.toFixed(1) : '—'}
                  </span>
                  <div className="flex w-full max-w-[48px] flex-1 items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-xl transition-all duration-500 ${
                        score === 0
                          ? 'bg-slate-200'
                          : passed
                            ? 'bg-gradient-to-t from-teal-600 to-emerald-500 shadow-xs'
                            : 'bg-gradient-to-t from-rose-500 to-amber-400'
                      }`}
                    />
                  </div>
                  <span className="font-mono text-xs font-extrabold text-slate-700">
                    GĐ {stageId}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs lg:col-span-5">
          <h3 className="text-lg font-extrabold text-slate-900">
            Chuyển Biến 4 Tiêu Chí (Trước → Sau)
          </h3>
          <p className="text-sm font-medium text-slate-600">
            Đối chiếu từ giai đoạn đầu tiên tới bài mới nhất
          </p>

          <div className="mt-5 space-y-4">
            {(
              [
                ['TR · Task Response', 'tr'],
                ['CC · Coherence & Cohesion', 'cc'],
                ['LR · Lexical Resource', 'lr'],
                ['GRA · Grammatical Range', 'gra'],
              ] as const
            ).map(([label, key]) => {
              const startVal = firstEval ? normalizeIeltsBand(firstEval.scores[key]) : 0;
              const endVal = latestEval ? normalizeIeltsBand(latestEval.scores[key]) : 0;
              const delta = roundToIeltsHalfStep(endVal - startVal);
              return (
                <div
                  key={key}
                  className="rounded-2xl border border-violet-100 bg-[#FFFDF9] p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-bold text-slate-900">{label}</span>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="text-xs font-bold text-slate-500">
                        {startVal.toFixed(1)} →
                      </span>
                      <span className="text-sm font-extrabold text-teal-800">
                        {endVal.toFixed(1)}
                      </span>
                      {completedSeries.length > 1 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                            delta >= 0
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {delta >= 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-600 to-violet-600 transition-all duration-500"
                      style={{ width: `${(endVal / 9.0) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BLOCK 3: Writing Style Comparison (Stage 01 vs Stage 06) + Strengths / Priorities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            Đối Chiếu Hành Văn: Giai Đoạn 01 vs Giai Đoạn 06
          </h3>
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="text-xs font-extrabold uppercase text-slate-600">
                Mở bài ban đầu (Giai đoạn 01)
              </div>
              <p className="mt-1.5 font-prompt text-[15.5px] leading-relaxed text-slate-800">
                {evaluations['01']?.learnerText || 'Chưa có bài nộp Giai đoạn 01.'}
              </p>
            </div>
            <div className="rounded-2xl border border-teal-200 bg-teal-50/55 p-4">
              <div className="text-xs font-extrabold uppercase text-teal-900">
                Bài Tự Viết Độc Lập (Giai đoạn 06)
              </div>
              <p className="mt-1.5 line-clamp-5 font-prompt text-[15.5px] leading-relaxed text-slate-950">
                {stage06Eval?.learnerText || 'Chưa có bài nộp Giai đoạn 06.'}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            Tổng Kết Điểm Mạnh &amp; Điểm Cần Tiếp Tục Mài Giũa
          </h3>
          {report ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-teal-200 bg-teal-50/75 p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-teal-900">
                  ✦ Điểm Mạnh Nổi Bật
                </div>
                <ul className="mt-2.5 space-y-2 text-sm font-semibold leading-relaxed text-slate-800">
                  {report.strengthsVi.map((s, idx) => (
                    <li key={idx}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-violet-200 bg-violet-50/75 p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
                  ◈ Điểm Cần Tiếp Tục Mài Giũa
                </div>
                <ul className="mt-2.5 space-y-2 text-sm font-semibold leading-relaxed text-slate-800">
                  {report.nextPrioritiesVi.map((p, idx) => (
                    <li key={idx}>• {p}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 p-6 text-sm font-medium text-slate-700">
              Nhấn nút <strong>“Tổng hợp Báo cáo AI chuyên sâu”</strong> ở góc trên để AI tổng hợp ✦ Điểm Mạnh Nổi Bật và ◈ Điểm Cần Tiếp Tục Mài Giũa từ toàn bộ bài làm của bạn.
            </div>
          )}
        </div>
      </div>

      {/* BLOCK 4: Side-by-Side Comparison Tables (Table 1 Rose vs Table 2 Teal/Violet) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* BẢNG 1: Nhóm lỗi hay sai & Trích dẫn từ bài làm */}
        <div className="rounded-3xl border-2 border-rose-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-900">
              Bảng đối chiếu 01
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-rose-900">
              Các Nhóm Lỗi Hay Sai &amp; Trích Dẫn Từ Bài Làm
            </h3>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-rose-200">
            <table className="w-full border-collapse text-left">
              <thead className="bg-rose-50 text-xs font-extrabold uppercase tracking-wider text-rose-900">
                <tr>
                  <th className="w-40 px-4 py-3.5">Nhóm lỗi &amp; Giai đoạn</th>
                  <th className="px-4 py-3.5">Trích dẫn câu sai &amp; Nguyên nhân</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-100 bg-white text-sm">
                {table1Rows.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-4 py-6 text-center font-medium text-slate-600">
                      Chưa ghi nhận lỗi sai nào! Hãy nhấn “Tổng hợp Báo cáo AI chuyên sâu” để kiểm tra thêm cơ hội nâng cấp.
                    </td>
                  </tr>
                ) : (
                  table1Rows.map((row) => (
                    <tr key={`${row.stt}-${row.studentQuote.slice(0, 12)}`}>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-mono font-extrabold text-rose-800">
                          {row.errorCategory}
                        </div>
                        <span className="mt-1 inline-block rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-violet-900">
                          {row.stageLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top space-y-1.5">
                        <div>
                          <del className="rounded bg-rose-100 px-1.5 py-0.5 font-semibold text-rose-900">
                            {row.studentQuote}
                          </del>
                        </div>
                        <p className="font-medium leading-relaxed text-slate-800">
                          {row.rootCauseVi}
                        </p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* BẢNG 2: Câu đã sửa chuẩn & Hướng cải thiện rút kinh nghiệm */}
        <div className="rounded-3xl border-2 border-teal-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-start gap-2">
            <Sparkles className="mt-1 h-5 w-5 text-teal-700 shrink-0" />
            <div>
              <span className="inline-flex rounded-full border border-emerald-300 bg-emerald-100 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-900">
                Bảng đối chiếu 02
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-teal-900">
                Câu Đã Sửa Chuẩn Band {targetBandNormalized.toFixed(1)} &amp; Hướng Cải Thiện
              </h3>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-teal-200">
            <table className="w-full border-collapse text-left">
              <thead className="bg-teal-50 text-xs font-extrabold uppercase tracking-wider text-teal-900">
                <tr>
                  <th className="px-4 py-3.5">Câu đã sửa chuẩn Band {targetBandNormalized.toFixed(1)}</th>
                  <th className="px-4 py-3.5">Hướng cải thiện rút kinh nghiệm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal-100 bg-white text-sm">
                {table2Rows.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-4 py-6 text-center font-medium text-slate-600">
                      Nhấn “Tổng hợp Báo cáo AI chuyên sâu” để tạo bảng đối chiếu câu sửa chuẩn Band {targetBandNormalized.toFixed(1)}.
                    </td>
                  </tr>
                ) : (
                  table2Rows.map((row) => (
                    <tr key={`${row.stt}-${row.band75Sentence.slice(0, 12)}`}>
                      <td className="px-4 py-3.5 align-top">
                        <strong className="font-bold leading-relaxed text-teal-900">
                          {row.band75Sentence}
                        </strong>
                      </td>
                      <td className="bg-violet-50/35 px-4 py-3.5 align-top font-semibold leading-relaxed text-indigo-950">
                        {row.improvementPrincipleVi}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* BLOCK 5: Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-violet-200 bg-gradient-to-r from-violet-50/90 via-[#FFFDF9] to-teal-50/90 p-5 sm:p-6 shadow-xs print:hidden">
        <button
          type="button"
          onClick={onRestartCurrentTopic}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 shadow-2xs transition hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>↺ Luyện lại bài vừa làm (Thử hướng tiếp cận khác)</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoStage08}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-800 cursor-pointer"
          >
            <span>Giai đoạn 08: Ôn tập &amp; Nâng Band (&gt; 90%)</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onGoNewTopic}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-700 to-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:from-indigo-800 hover:to-violet-800 cursor-pointer"
          >
            <span>Tiếp tục với bài mới / dạng bài mới →</span>
          </button>
        </div>
      </div>
    </div>
  );
};
