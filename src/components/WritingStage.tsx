import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  IELTSTopic,
  Stage06Brainstorm,
  StageEvaluation,
  TopicApproach,
  VocabItem,
  WritingStageId,
} from '../types';
import { playCelebrateFanfare, speakEnglish } from '../utils/audio';
import { useActiveSpeech } from '../hooks/useActiveSpeech';
import { runAiJob } from '../utils/safeFetch';
import {
  buildConsistentStageVietnameseText,
  buildSentenceBreakdowns,
  buildStage06StarterReference,
  buildStageIdeaFlow,
} from '../utils/stageScaffolds';
import {
  getMinCriterionScoreForTarget,
  getPassRuleBadgeText,
  normalizeIeltsBand,
} from '../utils/bandRules';

interface WritingStageProps {
  topic: IELTSTopic;
  approach: TopicApproach;
  stageId: WritingStageId;
  draft: string;
  stage05Draft?: string;
  stage06Brainstorm?: Stage06Brainstorm;
  evaluation?: StageEvaluation;
  targetBand: number;
  isNextStageUnlocked: boolean;
  onSelectApproach: (approachId: string) => void;
  onDraftChange: (text: string) => void;
  onStage06BrainstormChange?: (next: Stage06Brainstorm) => void;
  onEvaluationComplete: (ev: StageEvaluation) => void;
  onGoNextStage: () => void;
}

const STAGE_META: Record<
  WritingStageId,
  { pillTitle: string; subtitle: string; targetWordsHint: string }
> = {
  '01': {
    pillTitle: 'GIAI ĐOẠN 01 • DỊCH MỞ BÀI (INTRODUCTION)',
    subtitle: 'Paraphrase đề bài và nêu lập trường (Thesis Statement) rõ ràng bằng tiếng Anh học thuật.',
    targetWordsHint: 'Khuyến nghị: 35–60 từ',
  },
  '02': {
    pillTitle: 'GIAI ĐOẠN 02 • DỊCH THÂN BÀI 01 (PEEL + LOGICAL CHAIN)',
    subtitle: 'Triển khai trọn vẹn 4 mắt xích P → E (A→B) → E (Ví dụ) → L (B→C) cho đoạn Thân bài 1.',
    targetWordsHint: 'Khuyến nghị: 85–120 từ',
  },
  '03': {
    pillTitle: 'GIAI ĐOẠN 03 • DỊCH THÂN BÀI 02 (PEEL + LOGICAL CHAIN)',
    subtitle: 'Triển khai trọn vẹn 4 mắt xích P → E (A→B) → E (Ví dụ) → L (B→C) cho đoạn Thân bài 2.',
    targetWordsHint: 'Khuyến nghị: 85–120 từ',
  },
  '04': {
    pillTitle: 'GIAI ĐOẠN 04 • DỊCH KẾT LUẬN (CONCLUSION)',
    subtitle: 'Tái khẳng định lập trường và nêu khuyến nghị tương lai (không thêm ý mới).',
    targetWordsHint: 'Khuyến nghị: 30–50 từ',
  },
  '05': {
    pillTitle: 'GIAI ĐOẠN 05 • DỊCH TOÀN BÀI HOÀN CHỈNH (FULL ESSAY)',
    subtitle: 'Tự gõ liền mạch 4 đoạn văn tiếng Anh (~200–250+ từ) không nhìn gợi ý cấu trúc từng câu nhỏ.',
    targetWordsHint: 'Khuyến nghị: 220–320 từ',
  },
  '06': {
    pillTitle: 'GIAI ĐOẠN 06 • TỰ VIẾT ĐỘC LẬP (INDEPENDENT ESSAY WRITING)',
    subtitle: 'Viết bài hoàn chỉnh cho đề bài mới cùng chủ đề theo dàn ý và văn phong cá nhân.',
    targetWordsHint: 'Bắt buộc: 250+ từ chuẩn IELTS Task 2',
  },
};

function renderHighlightedGapText(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (!part.startsWith('[') || !part.endsWith(']')) {
      return <span key={idx}>{part}</span>;
    }
    return (
      <span
        key={idx}
        className="mx-0.5 inline-flex rounded-lg border border-teal-300 bg-white px-2 py-0.5 font-sans text-xs font-extrabold text-teal-900"
      >
        {part}
      </span>
    );
  });
}

function renderCollocationBadgeRow(
  v: VocabItem,
  activeSpeechKey: string | null,
  prefix: string
) {
  const ukKey = `${prefix}-${v.id}-en-GB`;
  const usKey = `${prefix}-${v.id}-en-US`;
  const isUkActive = activeSpeechKey === ukKey;
  const isUsActive = activeSpeechKey === usKey;

  return (
    <div
      key={v.id}
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-200/80 bg-white/95 px-3 py-2"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-md bg-violet-100 px-1.5 font-mono text-[11px] font-extrabold text-violet-900">
          {String(v.stt).padStart(2, '0')}
        </span>
        <span className="text-[14.5px] font-extrabold text-indigo-950">{v.term}</span>
        <span className="inline-flex items-center rounded-md border border-teal-300 bg-teal-50 px-2 py-0.5 font-mono text-[11.5px] font-bold text-teal-900">
          {v.ipa}
        </span>
        <button
          type="button"
          onClick={() => speakEnglish(v.term, 'en-GB', undefined, undefined, 0.85, ukKey)}
          className={`inline-flex items-center gap-0.5 rounded-md border px-2 py-0.5 text-[10.5px] font-bold transition cursor-pointer ${
            isUkActive
              ? 'border-teal-700 bg-teal-700 text-white shadow-xs ring-2 ring-teal-200 animate-pulse'
              : 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
          }`}
          title="Nghe phát âm Giọng Anh–Anh (UK)"
        >
          <Volume2 className="h-3 w-3" /> {isUkActive ? 'UK...' : 'UK'}
        </button>
        <button
          type="button"
          onClick={() => speakEnglish(v.term, 'en-US', undefined, undefined, 0.85, usKey)}
          className={`inline-flex items-center gap-0.5 rounded-md border px-2 py-0.5 text-[10.5px] font-bold transition cursor-pointer ${
            isUsActive
              ? 'border-violet-700 bg-violet-700 text-white shadow-xs ring-2 ring-violet-200 animate-pulse'
              : 'border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100'
          }`}
          title="Nghe phát âm Giọng Anh–Mỹ (US)"
        >
          <Volume2 className="h-3 w-3" /> {isUsActive ? 'US...' : 'US'}
        </button>
      </div>
      <span className="text-[15px] font-extrabold text-indigo-950">{v.meaningVi}</span>
    </div>
  );
}

function computeWordOverlapRatio(a: string, b: string): number {
  const wordsA = new Set(
    a
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3)
  );
  const wordsB = b
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);
  if (wordsA.size < 15 || wordsB.length < 15) return 0;
  let shared = 0;
  wordsB.forEach((w) => {
    if (wordsA.has(w)) shared++;
  });
  return shared / wordsB.length;
}

interface LocalFallbackCheck {
  wordCount: number;
  sentenceCount: number;
  recommendedMinWords: number;
  hasVietnameseDiacritics: boolean;
  matchedVocab: string[];
  peelConnectorsFound: string[];
}

function buildLocalFallbackCheck(
  text: string,
  stageId: WritingStageId,
  vocabTerms: string[]
): LocalFallbackCheck {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const sentenceCount = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3).length;
  const lower = text.toLowerCase();
  const hasVietnameseDiacritics =
    /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text);
  const matchedVocab = vocabTerms.filter((term) => {
    const clean = term.trim().toLowerCase();
    return clean.length >= 3 && lower.includes(clean);
  });
  const connectors = [
    'however',
    'therefore',
    'consequently',
    'moreover',
    'furthermore',
    'because',
    'since',
    'leads to',
    'results in',
    'for example',
    'for instance',
    'in conclusion',
    'to conclude',
    'while',
    'although',
  ];
  const peelConnectorsFound = connectors.filter((c) => lower.includes(c));
  const recommendedMinWords = stageId === '05' || stageId === '06' ? 250 : stageId === '02' || stageId === '03' ? 75 : 35;
  return {
    wordCount: words.length,
    sentenceCount,
    recommendedMinWords,
    hasVietnameseDiacritics,
    matchedVocab,
    peelConnectorsFound,
  };
}

export const WritingStage: React.FC<WritingStageProps> = ({
  topic,
  approach,
  stageId,
  draft,
  stage05Draft,
  stage06Brainstorm,
  evaluation,
  targetBand,
  isNextStageUnlocked,
  onSelectApproach,
  onDraftChange,
  onStage06BrainstormChange,
  onEvaluationComplete,
  onGoNextStage,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [apiFallbackReport, setApiFallbackReport] = useState<LocalFallbackCheck | null>(null);
  const [copiedOwnDraft, setCopiedOwnDraft] = useState(false);
  const [pasteShaking, setPasteShaking] = useState(false);
  const [pasteNotice, setPasteNotice] = useState(false);
  const [showInlineReminder, setShowInlineReminder] = useState(true);
  const activeSpeech = useActiveSpeech();

  const brainstormValue: Stage06Brainstorm = stage06Brainstorm || {
    intro: '',
    body1: '',
    body2: '',
    conclusion: '',
  };

  const handleBrainstormField = (field: keyof Stage06Brainstorm, value: string) => {
    onStage06BrainstormChange?.({
      ...brainstormValue,
      [field]: value,
    });
  };

  const meta = STAGE_META[stageId];
  const normalizedTarget = normalizeIeltsBand(targetBand);
  const isLowerBandTrack = normalizedTarget < 6.0;
  const minCriterionScore = getMinCriterionScoreForTarget(normalizedTarget);
  const activePromptEn = stageId === '06' ? topic.independentPromptEn : topic.promptEn;
  const activePromptVi = stageId === '06' ? topic.independentPromptVi : topic.promptVi;

  const isSegmentedStage =
    stageId === '01' || stageId === '02' || stageId === '03' || stageId === '04';

  const breakdownRows = useMemo(() => {
    if (!isSegmentedStage) return [];
    return buildSentenceBreakdowns(stageId, approach, topic.vocabList, targetBand);
  }, [isSegmentedStage, stageId, approach, topic.vocabList, targetBand]);

  const stage06Starters = useMemo(
    () => buildStage06StarterReference(targetBand),
    [targetBand]
  );

  const stageIdeaFlow = useMemo(
    () => (isSegmentedStage ? buildStageIdeaFlow(stageId, topic, approach) : []),
    [isSegmentedStage, stageId, topic, approach]
  );

  const vietnameseScaffold = useMemo(() => {
    if (stageId === '06') {
      const customPlan = [
        brainstormValue.intro && `Mở bài: ${brainstormValue.intro}`,
        brainstormValue.body1 && `Thân bài 01: ${brainstormValue.body1}`,
        brainstormValue.body2 && `Thân bài 02: ${brainstormValue.body2}`,
        brainstormValue.conclusion && `Kết luận: ${brainstormValue.conclusion}`,
      ]
        .filter(Boolean)
        .join('\n');
      return (
        `Tự lập dàn ý PEEL + chuỗi lập luận A → B → C cho đề bài độc lập: "${topic.independentPromptEn}". Yêu cầu đủ 4 đoạn với văn phong riêng.` +
        (customPlan ? `\n\nDàn ý học viên tự brainstorm:\n${customPlan}` : '')
      );
    }
    if (stageId === '05') {
      return [
        buildConsistentStageVietnameseText('01', approach),
        buildConsistentStageVietnameseText('02', approach),
        buildConsistentStageVietnameseText('03', approach),
        buildConsistentStageVietnameseText('04', approach),
      ].join('\n\n');
    }
    return buildConsistentStageVietnameseText(stageId, approach);
  }, [stageId, approach, topic.independentPromptEn, brainstormValue]);

  const wordCount = useMemo(() => {
    const trimmed = draft.trim();
    return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  }, [draft]);

  const stage06OverlapTooHigh = useMemo(() => {
    if (stageId !== '06' || !stage05Draft) return false;
    return computeWordOverlapRatio(stage05Draft, draft) > 0.72;
  }, [stageId, stage05Draft, draft]);

  const triggerPasteBlock = (e: React.ClipboardEvent | React.DragEvent) => {
    e.preventDefault();
    setPasteShaking(true);
    setPasteNotice(true);
    setTimeout(() => setPasteShaking(false), 450);
    setTimeout(() => setPasteNotice(false), 4200);
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    setApiFallbackReport(null);
    if (wordCount < 15) {
      setErrorMsg('Vui lòng tự gõ tối thiểu 15 từ tiếng Anh trước khi nộp chấm điểm.');
      return;
    }
    if (stageId === '06' && stage06OverlapTooHigh) {
      setErrorMsg(
        'Bài Tự viết Độc lập (Giai đoạn 06) đang lặp lại quá nhiều nội dung từ bài dịch Giai đoạn 05. Hãy triển khai ý tưởng riêng cho đề bài mới.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const data = await runAiJob<{ evaluation?: StageEvaluation; error?: string }>(
        '/api/ai/evaluate-writing',
        {
          promptEn: activePromptEn,
          stageId,
          stageTitle: meta.pillTitle,
          approachTitleVi: approach.titleVi,
          vietnameseScaffold,
          learnerText: draft,
          targetVocabTerms: topic.vocabList.map((v) => v.term),
          targetBand,
        },
        'Không thể chấm bài lúc này.'
      );
      const rawEval = data?.evaluation;
      if (
        !rawEval ||
        typeof rawEval !== 'object' ||
        !rawEval.scores ||
        typeof rawEval.scores.overallBand !== 'number'
      ) {
        throw new Error(
          data?.error || 'Phản hồi chấm điểm từ máy chủ chưa đầy đủ dữ liệu hợp lệ. Vui lòng thử lại.'
        );
      }
      const safeEval: StageEvaluation = {
        ...rawEval,
        errors: Array.isArray(rawEval.errors) ? rawEval.errors : [],
        peelLogicScore: rawEval.peelLogicScore || {
          pointClear: true,
          abcChainScore: 70,
          exampleRelevant: true,
          linkStrong: true,
          logicCommentVi: 'Đã ghi nhận mạch lập luận PEEL.',
        },
        criteriaFeedback: rawEval.criteriaFeedback || {
          trVi: 'Đã hoàn thành phản hồi nhiệm vụ đề bài.',
          ccVi: 'Đã kiểm tra tính mạch lạc và liên kết.',
          lrVi: 'Đã đánh giá vốn từ vựng học thuật.',
          graVi: 'Đã đánh giá độ đa dạng và chính xác ngữ pháp.',
        },
      };
      onEvaluationComplete(safeEval);
      if (safeEval.passed) {
        playCelebrateFanfare(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối máy chủ chấm bài.';
      setErrorMsg(msg);
      setApiFallbackReport(
        buildLocalFallbackCheck(
          draft,
          stageId,
          topic.vocabList.map((v) => v.term)
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const nextStageLabel =
    stageId === '01'
      ? 'Mở khóa Giai đoạn 02: Dịch Thân Bài 01'
      : stageId === '02'
        ? 'Mở khóa Giai đoạn 03: Dịch Thân Bài 02'
        : stageId === '03'
          ? 'Mở khóa Giai đoạn 04: Dịch Kết Luận'
          : stageId === '04'
            ? 'Mở khóa Giai đoạn 05: Dịch Cả Bài'
            : stageId === '05'
              ? 'Mở khóa Giai đoạn 06: Tự Viết Độc Lập'
              : 'Xem Báo Cáo Cải Thiện Giai đoạn 07';

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Unified 5-Tier Workspace Card */}
      <div className="rounded-3xl border border-teal-200 bg-white/95 p-4 sm:p-6 shadow-xs space-y-5">
        {/* TẦNG 1: Thanh Tiêu Đề Giai Đoạn & Đề Bài Newsreader */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-teal-100 pb-4">
          <div className="max-w-4xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full bg-teal-800 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                {meta.pillTitle}
              </span>
              <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 text-[11px] font-extrabold text-amber-900">
                {getPassRuleBadgeText(normalizedTarget)}
              </span>
            </div>
            <h2 className="font-prompt text-xl sm:text-2xl font-semibold leading-relaxed text-slate-900">
              “{activePromptEn}”
            </h2>
            <p className="text-[15.5px] font-semibold leading-relaxed text-slate-800">
              {activePromptVi}
            </p>
          </div>

          <div className="rounded-2xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-extrabold text-violet-950">
            Hướng tiếp cận: <span className="text-violet-800">{approach.titleVi}</span>
          </div>
        </div>

        {/* TẦNG 2: Chọn Hướng Tiếp Cận (Thẻ chi tiết ở Stage 01; nút chọn nhanh ở Stage 02..05) */}
        {stageId !== '06' && (
          <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/50 p-3.5 sm:p-4 space-y-3">
            {stageId === '01' ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
                      Chọn hướng tiếp cận cho bài viết ({topic.approaches.length} hướng khả dụng)
                    </span>
                    <p className="mt-0.5 text-xs font-semibold text-violet-900/80">
                      Học viên có thể chọn 1 trong các lập trường bên dưới; Mở bài, 2 Thân bài và Kết luận sẽ tự động đồng bộ theo hướng bạn chọn.
                    </p>
                  </div>
                  <span className="rounded-full border border-violet-300 bg-white px-3 py-1 text-[11px] font-extrabold text-violet-900">
                    Mục tiêu: Band {normalizedTarget.toFixed(1)}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                  {topic.approaches.map((app, idx) => {
                    const selected = app.id === approach.id;
                    const introPreview = buildConsistentStageVietnameseText('01', app);
                    return (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => onSelectApproach(app.id)}
                        className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                          selected
                            ? 'border-violet-700 bg-violet-800 text-white shadow-sm'
                            : 'border-violet-200 bg-white text-slate-900 hover:border-violet-400 hover:bg-violet-50/70'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                                selected
                                  ? 'bg-white/20 text-white'
                                  : 'bg-violet-100 text-violet-900'
                              }`}
                            >
                              Hướng 0{idx + 1}
                            </span>
                            {selected && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-200">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Đang chọn
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-extrabold leading-snug">{app.titleVi}</div>
                          <p
                            className={`text-xs font-medium leading-relaxed ${
                              selected ? 'text-violet-100' : 'text-slate-700'
                            }`}
                          >
                            {app.stanceVi}
                          </p>
                        </div>
                        <div
                          className={`mt-3 rounded-xl border p-2.5 text-[11.5px] leading-relaxed ${
                            selected
                              ? 'border-white/20 bg-white/10 text-violet-50'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="font-extrabold">Mở bài mẫu: </span>
                          {introPreview}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
                    Chọn nhanh hướng tiếp cận bài viết
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {topic.approaches.map((app) => {
                      const selected = app.id === approach.id;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => onSelectApproach(app.id)}
                          className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                            selected
                              ? 'bg-violet-800 text-white shadow-xs'
                              : 'border border-violet-200 bg-white text-violet-900 hover:bg-violet-100'
                          }`}
                        >
                          {app.titleVi}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-indigo-950">
                  <span className="text-violet-800">Mạch 4 đoạn: </span>
                  {approach.stanceVi}
                </div>
              </>
            )}
          </div>
        )}

        {/* STAGE 01-04: TẦNG 3 — Flow Tư Duy & Câu Hỏi Mở Định Hướng Ý Tưởng */}
        {isSegmentedStage && (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-950">
                  {stageId === '01'
                    ? 'Flow Tư Duy & Câu Hỏi Mở Định Hướng Ý Tưởng Mở Bài'
                    : stageId === '02'
                      ? 'Flow Tư Duy PEEL (A → B → C) & Câu Hỏi Mở Thân Bài 01'
                      : stageId === '03'
                        ? 'Flow Tư Duy PEEL (A → B → C) & Câu Hỏi Mở Thân Bài 02'
                        : 'Flow Tư Duy & Câu Hỏi Mở Định Hướng Ý Tưởng Kết Luận'}
                </div>
                <p className="mt-0.5 text-sm font-semibold text-amber-900/90">
                  {stageId === '02' || stageId === '03'
                    ? 'Lần lượt trả lời 4 câu hỏi mở theo chuỗi PEEL (P → E → E → L) để ra trọn vẹn ý tưởng cho các câu bên dưới.'
                    : 'Trả lời nhanh 3 câu hỏi mở theo luồng bên dưới để tự hình thành ý tưởng cho từng câu cần dịch.'}
                </p>
              </div>
              <span className="rounded-full border border-teal-300 bg-white px-3 py-1 text-[11px] font-extrabold text-teal-900">
                {stageId === '01'
                  ? 'Idea Flow: Bối cảnh → 2 nhánh Thân bài → Lập trường'
                  : stageId === '02' || stageId === '03'
                    ? 'PEEL Flow: Point (P) → Explain (A→B→C) → Example (E) → Link (L)'
                    : 'Idea Flow: Tóm lược → Tái khẳng định → Khuyến nghị'}
              </span>
            </div>

            <div
              className={`grid grid-cols-1 gap-3 ${
                stageId === '02' || stageId === '03'
                  ? 'md:grid-cols-2 xl:grid-cols-4'
                  : 'lg:grid-cols-3'
              }`}
            >
              {stageIdeaFlow.map((item, idx) => (
                <div
                  key={item.stepNumber}
                  className="relative flex flex-col justify-between rounded-2xl border border-amber-200 bg-white/95 p-4 shadow-2xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-800 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-white">
                        Bước {item.stepNumber}
                      </span>
                      <span className="rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-900">
                        {item.targetSentenceLabel}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-extrabold text-slate-900">{item.title}</h3>
                    <p className="rounded-xl border border-violet-100 bg-violet-50/60 px-3 py-2.5 text-[14px] font-bold leading-relaxed text-indigo-950">
                      ? {item.openQuestionVi}
                    </p>
                  </div>
                  <div className="mt-3 border-t border-amber-100 pt-2.5 text-[13.5px] font-semibold leading-relaxed text-slate-700">
                    {item.ideaCueVi}
                  </div>
                  {idx < stageIdeaFlow.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`hidden ${
                        stageId === '02' || stageId === '03' ? 'xl:flex' : 'lg:flex'
                      } absolute -right-3 top-1/2 z-10 h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-amber-300 bg-amber-100 text-xs font-extrabold text-amber-900 shadow-2xs`}
                    >
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STAGE 01-04: TẦNG 4 (Bảng Phân Rã Từng Câu & Gợi Ý 2 Cột — Khóa Copy) */}
        {isSegmentedStage && (
          <div
            onCopy={(e) => e.preventDefault()}
            className="select-none rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Phân rã từng câu &amp; Gợi ý cấu trúc · Collocations (Khóa Copy)
              </span>
              <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-[11px] font-extrabold text-teal-900">
                Chuẩn Band {targetBand.toFixed(1)}
              </span>
            </div>

            <div className="space-y-4">
              {breakdownRows.map((row) => (
                <div
                  key={row.id}
                  className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5"
                >
                  {/* Hộp tím nhạt câu tiếng Việt */}
                  <div className="rounded-xl border border-purple-200 bg-purple-50/70 px-4 py-2.5 space-y-1">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-purple-900">
                      {row.roleTitle}
                    </div>
                    <p className="text-indigo-950 font-bold text-[15.5px] sm:text-[16.5px] leading-relaxed">
                      {row.vietnameseSentence}
                    </p>
                  </div>

                  {/* Lưới 2 cột bằng nhau: Cấu trúc dẫn vào (Teal) + Từ vựng & Collocations (Violet) */}
                  <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                    <div className="rounded-xl border border-teal-200 bg-teal-50/55 p-3.5 space-y-1.5">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-teal-900">
                        ★ Cấu trúc dẫn vào:
                      </div>
                      <p className="font-prompt text-[16px] font-medium leading-relaxed text-slate-950">
                        {renderHighlightedGapText(row.starterStructureEn)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-violet-200 bg-violet-50/55 p-3.5 space-y-2">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
                        ★ Từ vựng &amp; Collocations:
                      </div>
                      <div className="space-y-1.5">
                        {row.collocations.map((v) =>
                          renderCollocationBadgeRow(v, activeSpeech.key, `ws-${row.id}`)
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STAGE 06: Hộp Hướng Dẫn Tím + Lưới 2 Cột (Trái: Tự Brainstorm PEEL | Phải: Tham khảo Khóa Copy) */}
        {stageId === '06' && (
          <div className="space-y-4">
            <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/75 p-4 text-[15px] font-semibold leading-relaxed text-indigo-950">
              <strong className="font-extrabold text-violet-900">Yêu cầu Tư duy Độc lập: </strong>
              Hãy tự trả lời các câu hỏi gợi ý để brainstorm dàn ý PEEL + chuỗi lập luận A → B → C cho đề bài mới bên trên, sau đó viết trọn bài tiếng Anh bên dưới. Hệ thống tự động kiểm tra chống sao chép nguyên văn bài dịch Giai đoạn 05.
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Cột Trái: 1. Tự Brainstorm Dàn Ý Trọng Tâm (PEEL) — Để trống + Câu hỏi gợi ý */}
              <div className="rounded-2xl border border-teal-200 bg-teal-50/45 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-teal-900">
                    1. Tự Brainstorm Dàn Ý Trọng Tâm (PEEL)
                  </div>
                  <span className="rounded-full border border-teal-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                    Tự lưu nháp dàn ý
                  </span>
                </div>
                <div className="space-y-3">
                  {(
                    [
                      {
                        key: 'intro' as const,
                        title: 'Mở bài (Introduction)',
                        question:
                          'Em sẽ paraphrase đề bài mới thế nào và chọn lập trường (nghiêng về ưu hay nhược điểm / có điều kiện gì)?',
                        placeholder:
                          'Ghi chú ý Mở bài: Paraphrase từ khóa đề mới + Thesis Statement...',
                        rows: 2,
                      },
                      {
                        key: 'body1' as const,
                        title: 'Thân bài 01 (PEEL + A → B → C)',
                        question:
                          '(P) Luận điểm 1 là gì? → (E) Nguyên nhân A dẫn qua cơ chế B thế nào? → (E) Ví dụ thực tế? → (L) Hệ quả C?',
                        placeholder:
                          'Brainstorm Thân bài 01: (P) ... → (A) ... → (B) ... → (C) ... + Ví dụ...',
                        rows: 3,
                      },
                      {
                        key: 'body2' as const,
                        title: 'Thân bài 02 (PEEL + A → B → C)',
                        question:
                          '(P) Luận điểm 2 là gì? → (E) Cơ chế A → B ra sao? → (E) Bằng chứng minh họa? → (L) Chốt ý?',
                        placeholder:
                          'Brainstorm Thân bài 02: (P) ... → (A) ... → (B) ... → (C) ... + Ví dụ...',
                        rows: 3,
                      },
                      {
                        key: 'conclusion' as const,
                        title: 'Kết luận (Conclusion)',
                        question:
                          'Tóm lại lập trường bằng từ ngữ mới thế nào và có khuyến nghị thực tế gì cho tương lai (không thêm ý mới)?',
                        placeholder:
                          'Ghi chú ý Kết luận: Restate Thesis + Khuyến nghị / Tầm nhìn...',
                        rows: 2,
                      },
                    ]
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="rounded-xl border border-teal-200 bg-white p-3.5 space-y-2 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-sm font-extrabold text-teal-900">{item.title}</span>
                      </div>
                      <p className="rounded-lg border border-amber-200 bg-amber-50/75 px-3 py-2 text-[13.5px] font-bold leading-relaxed text-indigo-950">
                        ? {item.question}
                      </p>
                      <textarea
                        rows={item.rows}
                        value={brainstormValue[item.key]}
                        onChange={(e) => handleBrainstormField(item.key, e.target.value)}
                        placeholder={item.placeholder}
                        className="w-full rounded-xl border border-teal-200 bg-[#FFFDF9] px-3 py-2.5 text-[14.5px] font-medium leading-relaxed text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Cột Phải: 2. Các Cấu Trúc Dẫn Vào & Từ Vựng Đã Học (Khóa Copy) */}
              <div
                onCopy={(e) => e.preventDefault()}
                className="select-none rounded-2xl border border-violet-200 bg-violet-50/45 p-4 space-y-2.5"
              >
                <div className="text-xs font-extrabold uppercase tracking-wider text-violet-900">
                  2. Các Cấu Trúc Dẫn Vào &amp; Từ Vựng Đã Học (Khóa Copy)
                </div>
                <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                  {stage06Starters.map((st, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm"
                    >
                      <span className="mr-2 inline-block rounded-md bg-violet-800 px-2 py-0.5 text-[10px] font-extrabold text-white">
                        [{st.stageTag}]
                      </span>
                      <span className="text-xs font-bold text-slate-600">{st.roleVi}</span>
                      <div className="mt-1 font-prompt text-[15px] font-medium text-slate-950">
                        {st.structureEn}
                      </div>
                    </div>
                  ))}
                  <div className="pt-1 text-xs font-extrabold uppercase text-indigo-950">
                    Từ vựng &amp; Collocations gợi ý ({topic.vocabList.length} mục):
                  </div>
                  {topic.vocabList.map((v) =>
                    renderCollocationBadgeRow(v, activeSpeech.key, 's06')
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TẦNG 5: Khung Tự Gõ Tay (Paste-Blocked) & Chấm Điểm */}
        <div
          className={`rounded-2xl border-2 bg-[#FFFDF9] p-4 sm:p-5 space-y-4 transition-colors ${
            pasteShaking
              ? 'animate-berry-shake border-rose-500 ring-4 ring-rose-100'
              : 'border-teal-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-950">
                ⌨ Bắt buộc tự gõ tay (Chống Dán)
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono tabular-nums text-xs font-extrabold text-slate-800">
                Số từ: {wordCount} từ
              </span>
            </div>
            <span className="text-xs font-bold text-slate-600">{meta.targetWordsHint}</span>
          </div>

          {/* Nhắc lại đoạn Tiếng Việt ngay phía trên khung gõ tiếng Anh */}
          <div className="rounded-2xl border border-amber-300 bg-amber-50/90 px-4 py-3.5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-950">
                <BookOpen className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  {isSegmentedStage
                    ? `Nhắc lại đoạn Tiếng Việt cần dịch (${
                        stageId === '01'
                          ? 'Mở bài'
                          : stageId === '02'
                            ? 'Thân bài 01'
                            : stageId === '03'
                              ? 'Thân bài 02'
                              : 'Kết luận'
                      })`
                    : stageId === '05'
                      ? 'Nhắc lại dàn ý 4 đoạn Tiếng Việt (Xem nhanh khi ghép bài)'
                      : 'Nhắc lại Đề bài & Định hướng Tiếng Việt (Giai đoạn 06)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowInlineReminder((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                {showInlineReminder ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span>Thu gọn</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span>Hiện đoạn Tiếng Việt</span>
                  </>
                )}
              </button>
            </div>

            {showInlineReminder && (
              <div className="mt-2.5 border-t border-amber-200/90 pt-2.5">
                {isSegmentedStage && (
                  <p className="text-[15.5px] sm:text-[16.5px] font-bold leading-relaxed text-indigo-950">
                    {vietnameseScaffold}
                  </p>
                )}

                {stageId === '05' && (
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {[
                      { label: '01. Mở bài:', text: buildConsistentStageVietnameseText('01', approach) },
                      { label: '02. Thân bài 01:', text: buildConsistentStageVietnameseText('02', approach) },
                      { label: '03. Thân bài 02:', text: buildConsistentStageVietnameseText('03', approach) },
                      { label: '04. Kết luận:', text: buildConsistentStageVietnameseText('04', approach) },
                    ].map((block) => (
                      <div
                        key={block.label}
                        className="rounded-xl border border-amber-200 bg-white/95 px-3.5 py-2.5 text-[14.5px] leading-relaxed text-indigo-950"
                      >
                        <strong className="mr-1.5 font-extrabold text-amber-900">{block.label}</strong>
                        <span className="font-semibold">{block.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                {stageId === '06' && (
                  <div className="space-y-1.5">
                    <p className="font-prompt text-[15.5px] font-semibold leading-relaxed text-slate-900">
                      “{activePromptEn}”
                    </p>
                    <p className="text-[15px] font-bold leading-relaxed text-indigo-950">
                      {activePromptVi}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {pasteNotice && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-rose-300 bg-rose-100 px-4 py-3 text-sm font-bold text-rose-900 animate-gentle-pop">
              <ShieldAlert className="h-5 w-5 shrink-0 text-rose-700" />
              <span>
                Đã chặn thao tác Dán (Paste)! Hãy tự gõ từng từ để rèn phản xạ từ vựng &amp; ngữ pháp chuẩn phòng thi.
              </span>
            </div>
          )}

          <textarea
            rows={stageId === '05' || stageId === '06' ? 11 : 6}
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onPaste={triggerPasteBlock}
            onDrop={triggerPasteBlock}
            spellCheck={false}
            placeholder={
              stageId === '05' || stageId === '06'
                ? 'Tự gõ hoàn chỉnh 4 đoạn văn tiếng Anh tại đây (chặn Paste)...'
                : 'Tự gõ bản dịch tiếng Anh học thuật của bạn tại đây (chặn Paste)...'
            }
            className="w-full rounded-2xl border border-teal-200 bg-white p-4 sm:p-5 text-base font-medium leading-relaxed text-slate-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
          />

          {errorMsg && (
            <div className="space-y-3 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3.5 text-sm text-rose-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-rose-900">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-extrabold text-rose-900 transition hover:bg-rose-100 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Thử chấm AI lại</span>
                </button>
              </div>

              {apiFallbackReport && (
                <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-3.5 text-xs text-slate-900 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold uppercase tracking-wider text-amber-950">
                      Kiểm tra sơ bộ dự phòng (Cục bộ — Bài viết của bạn vẫn được giữ nguyên)
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(draft).then(() => {
                          setCopiedOwnDraft(true);
                          setTimeout(() => setCopiedOwnDraft(false), 2500);
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-extrabold text-amber-950 hover:bg-amber-100 cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{copiedOwnDraft ? 'Đã chép bài viết' : 'Sao chép bài vừa viết'}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg border border-amber-200 bg-white px-3 py-2">
                      <span className="font-bold text-slate-600">Độ dài bài viết: </span>
                      <span className="font-extrabold text-slate-950">
                        {apiFallbackReport.wordCount} từ ({apiFallbackReport.sentenceCount} câu)
                      </span>{' '}
                      <span className="text-slate-600">
                        (khuyến nghị &ge; {apiFallbackReport.recommendedMinWords} từ)
                      </span>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-white px-3 py-2">
                      <span className="font-bold text-slate-600">Ngôn ngữ: </span>
                      <span
                        className={`font-extrabold ${
                          apiFallbackReport.hasVietnameseDiacritics
                            ? 'text-rose-800'
                            : 'text-emerald-800'
                        }`}
                      >
                        {apiFallbackReport.hasVietnameseDiacritics
                          ? 'Còn ký tự tiếng Việt chưa dịch'
                          : '100% tiếng Anh'}
                      </span>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-white px-3 py-2">
                      <span className="font-bold text-slate-600">Từ vựng mục tiêu: </span>
                      <span className="font-extrabold text-violet-900">
                        {apiFallbackReport.matchedVocab.length > 0
                          ? `${apiFallbackReport.matchedVocab.length} cụm (${apiFallbackReport.matchedVocab
                              .slice(0, 3)
                              .join(', ')})`
                          : 'Chưa phát hiện cụm từ mục tiêu'}
                      </span>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-white px-3 py-2">
                      <span className="font-bold text-slate-600">Từ nối PEEL: </span>
                      <span className="font-extrabold text-teal-900">
                        {apiFallbackReport.peelConnectorsFound.length > 0
                          ? apiFallbackReport.peelConnectorsFound.slice(0, 4).join(', ')
                          : 'Nên bổ sung từ nối logic (therefore, because...)'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-semibold text-slate-600">
              Điểm số trên chỉ mang tính tham khảo · Chấm chuẩn Band {targetBand.toFixed(1)} &amp; PEEL A → B → C.
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-700 px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:from-teal-800 hover:to-emerald-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Giám khảo AI đang chấm bài...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Chấm Điểm &amp; Sửa Lỗi Chi Tiết</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Evaluation Feedback Panel */}
      {evaluation && (
        <div className="space-y-6 rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs sm:p-8 animate-fade-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-violet-100 pb-5">
            <div>
              <div className="flex items-center gap-2.5">
                {evaluation.passed ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100 px-3.5 py-1 text-xs font-extrabold uppercase text-emerald-900">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {isLowerBandTrack
                        ? `Đạt chuẩn mở khóa (Overall ≥ ${normalizedTarget.toFixed(1)})`
                        : 'Đạt chuẩn mở khóa (4 tiêu chí ≥ 6.0)'}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-100 px-3.5 py-1 text-xs font-extrabold uppercase text-rose-900">
                    <AlertCircle className="h-4 w-4" />
                    <span>
                      {isLowerBandTrack
                        ? `Cần chỉnh sửa (Overall < ${normalizedTarget.toFixed(1)})`
                        : 'Cần chỉnh sửa (< 6.0)'}
                    </span>
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-xl font-extrabold text-slate-900">
                {evaluation.passed
                  ? isLowerBandTrack
                    ? `Chúc mừng! Bài viết đạt Overall ${evaluation.scores.overallBand.toFixed(1)} ≥ ${normalizedTarget.toFixed(1)} (theo Band đã chọn)`
                    : 'Chúc mừng! Tất cả 4 tiêu chí đều đạt chuẩn (≥ 6.0)'
                  : isLowerBandTrack
                    ? `Chưa đạt điều kiện qua bước (Cần Overall Band ≥ ${normalizedTarget.toFixed(1)})`
                    : 'Chưa đạt điều kiện qua bước (Cần tất cả 4 tiêu chí ≥ 6.0)'}
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-600">
                Điểm số trên chỉ mang tính tham khảo · {evaluation.wordCount} từ · Chấm chuẩn mục tiêu Band {normalizedTarget.toFixed(1)} (PEEL + A → B → C)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-violet-200 bg-violet-50 px-5 py-2.5 text-center">
                <div className="text-[11px] font-extrabold uppercase text-violet-800">Overall Band</div>
                <div className="font-mono tabular-nums text-2xl font-extrabold text-slate-950">
                  {evaluation.scores.overallBand.toFixed(1)}
                </div>
              </div>
              {(evaluation.passed || isNextStageUnlocked) && (
                <button
                  type="button"
                  onClick={onGoNextStage}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-800 cursor-pointer"
                >
                  <span>{nextStageLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* 4 IELTS Criteria Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ['TR · Task Response', evaluation.scores.tr, evaluation.criteriaFeedback.trVi],
                ['CC · Coherence & Cohesion', evaluation.scores.cc, evaluation.criteriaFeedback.ccVi],
                ['LR · Lexical Resource', evaluation.scores.lr, evaluation.criteriaFeedback.lrVi],
                ['GRA · Grammatical Range', evaluation.scores.gra, evaluation.criteriaFeedback.graVi],
              ] as const
            ).map(([label, score, feedback]) => {
              const ok = score >= minCriterionScore;
              const isSoftLowerBand = !ok && isLowerBandTrack && evaluation.passed;
              return (
                <div
                  key={label}
                  className={`rounded-2xl border p-4.5 ${
                    ok
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : isSoftLowerBand
                        ? 'border-amber-300 bg-amber-50/70'
                        : 'border-rose-300 bg-rose-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900">{label}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono tabular-nums text-sm font-extrabold ${
                        ok
                          ? 'bg-emerald-100 text-emerald-900'
                          : isSoftLowerBand
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-rose-100 text-rose-900'
                      }`}
                    >
                      {score.toFixed(1)}{' '}
                      {ok
                        ? '✓'
                        : isSoftLowerBand
                          ? `(Mục tiêu ${normalizedTarget.toFixed(1)})`
                          : `< ${minCriterionScore.toFixed(1)}`}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-800">
                    {feedback}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Summary & PEEL Logic Evaluation */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-teal-200 bg-teal-50/55 p-5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                Nhận xét tổng quan từ Giám khảo
              </div>
              <p className="mt-2 text-[15px] font-medium leading-relaxed text-slate-800">
                {evaluation.summaryVi}
              </p>
              <div className="mt-4 border-t border-teal-200 pt-3.5 text-sm text-slate-800">
                <strong className="text-violet-900">
                  Đánh giá mạch logic PEEL (A → B → C): {evaluation.peelLogicScore.abcChainScore}/10
                </strong>
                <p className="mt-1 font-medium leading-relaxed">
                  {evaluation.peelLogicScore.logicCommentVi}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-900">
                <Sparkles className="h-4 w-4" />
                <span>Bản nâng cấp tham khảo chuẩn Band {normalizedTarget.toFixed(1)}</span>
              </div>
              <p className="mt-2.5 font-prompt text-[17px] leading-relaxed text-slate-950">
                {evaluation.modelUpgradeEn}
              </p>
            </div>
          </div>

          {/* Detected Errors Table */}
          {evaluation.errors.length > 0 && (
            <div>
              <div className="text-sm font-extrabold text-rose-900">
                Các điểm cần sửa trực tiếp (đã lưu vào hồ sơ cho Báo cáo Giai đoạn 07)
              </div>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-rose-200">
                <table className="w-full min-w-[700px] border-collapse text-left">
                  <thead className="bg-rose-50 text-xs font-extrabold uppercase tracking-wider text-rose-900">
                    <tr>
                      <th className="w-32 px-4 py-3.5">Nhóm lỗi</th>
                      <th className="px-4 py-3.5">Trích dẫn câu gốc &amp; Phân tích</th>
                      <th className="px-4 py-3.5">Câu sửa chuẩn Band {normalizedTarget.toFixed(1)} &amp; Nguyên tắc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rose-100 bg-white text-sm">
                    {evaluation.errors.map((err, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3.5 align-top font-mono font-extrabold text-rose-800">
                          {err.errorGroup}
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className="font-semibold text-slate-950">“{err.wrongQuote}”</div>
                          <div className="mt-1.5 font-medium leading-relaxed text-slate-800">
                            {err.explanationVi}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top">
                          <div className="font-bold text-emerald-900">{err.correctedBand75}</div>
                          <div className="mt-1.5 font-semibold leading-relaxed text-indigo-950">
                            → {err.improvementPrincipleVi}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
