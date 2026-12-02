import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Loader2,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import type { IELTSTopic, LearnerProfile, Stage08ReviewResult, TopicApproach, VocabItem } from '../types';
import { playCelebrateFanfare, playErrorTone, playSuccessChime, speakEnglish } from '../utils/audio';
import { useActiveSpeech } from '../hooks/useActiveSpeech';
import {
  evaluateAllTopicsBandMastery,
  getAllowedTargetBands,
  getBandStepRuleDescription,
  getBandTierProfile,
} from '../utils/bandRules';
import { parseJsonResponse } from '../utils/safeFetch';

interface Stage08ReviewChallengeProps {
  learner: LearnerProfile;
  topic: IELTSTopic;
  allRequiredTopics: IELTSTopic[];
  approach: TopicApproach;
  reviewState?: Stage08ReviewResult;
  onSaveAttempt: (scorePercent: number, passed90: boolean) => void;
  onBandDecision: (
    decision: 'stay' | 'level_up',
    newTargetBand?: number,
    scorePercent?: number
  ) => Promise<void>;
  onSelectTopic: (topicId: string) => void;
  onGoBackPractice: () => void;
}

type ChallengeItem =
  | {
      kind: 'vocab_mc';
      id: string;
      vocab: VocabItem;
      options: string[];
    }
  | {
      kind: 'vocab_typing';
      id: string;
      vocab: VocabItem;
    }
  | {
      kind: 'idea_translation';
      id: string;
      labelVi: string;
      vietnameseIdea: string;
    };

function normalizeAnswer(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildMixedChallenge(topic: IELTSTopic, approach: TopicApproach): ChallengeItem[] {
  const vocabSample = shuffle(topic.vocabList).slice(0, Math.min(5, topic.vocabList.length));
  const vocabChallenges: ChallengeItem[] = vocabSample.map((vocab, idx) => {
    if (idx % 2 === 0) {
      const distractors = shuffle(topic.vocabList.filter((v) => v.id !== vocab.id))
        .slice(0, 3)
        .map((d) => d.meaningVi);
      return {
        kind: 'vocab_mc',
        id: `v-${vocab.id}-${idx}`,
        vocab,
        options: shuffle([vocab.meaningVi, ...distractors]),
      };
    }
    return {
      kind: 'vocab_typing',
      id: `v-${vocab.id}-${idx}`,
      vocab,
    };
  });

  const ideaPool: { labelVi: string; vietnameseIdea: string }[] = [
    { labelVi: 'Ý tưởng Mở bài (Stage 01)', vietnameseIdea: approach.introVi },
    {
      labelVi: 'Luận điểm & Giải thích A → B → C (Thân bài 1)',
      vietnameseIdea: `${approach.body1.pointVi} ${approach.body1.explainChain.causeA} → ${approach.body1.explainChain.mechanismB} → ${approach.body1.explainChain.outcomeC}`,
    },
    {
      labelVi: 'Ví dụ & Chốt ý (Thân bài 1)',
      vietnameseIdea: `${approach.body1.exampleVi} ${approach.body1.linkVi}`,
    },
    {
      labelVi: 'Luận điểm & Giải thích A → B → C (Thân bài 2)',
      vietnameseIdea: `${approach.body2.pointVi} ${approach.body2.explainChain.causeA} → ${approach.body2.explainChain.mechanismB} → ${approach.body2.explainChain.outcomeC}`,
    },
    {
      labelVi: 'Ý tưởng Kết luận (Stage 04)',
      vietnameseIdea: approach.conclusionVi,
    },
  ];

  const ideaChallenges: ChallengeItem[] = shuffle(ideaPool)
    .slice(0, 3)
    .map((item, idx) => ({
      kind: 'idea_translation',
      id: `idea-${idx}-${item.labelVi}`,
      labelVi: item.labelVi,
      vietnameseIdea: item.vietnameseIdea,
    }));

  // Interleave vocab and idea translation cleanly
  const combined: ChallengeItem[] = [];
  const maxLen = Math.max(vocabChallenges.length, ideaChallenges.length);
  for (let i = 0; i < maxLen; i++) {
    if (vocabChallenges[i]) combined.push(vocabChallenges[i]);
    if (ideaChallenges[i]) combined.push(ideaChallenges[i]);
  }
  return combined;
}

export const Stage08ReviewChallenge: React.FC<Stage08ReviewChallengeProps> = ({
  learner,
  topic,
  allRequiredTopics,
  approach,
  reviewState,
  onSaveAttempt,
  onBandDecision,
  onSelectTopic,
  onGoBackPractice,
}) => {
  const [activeTab, setActiveTab] = useState<'review' | 'challenge'>('challenge');
  const [items, setItems] = useState<ChallengeItem[]>(() => buildMixedChallenge(topic, approach));
  const [qIdx, setQIdx] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [selectedMc, setSelectedMc] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState('');
  const [ideaTranslation, setIdeaTranslation] = useState('');
  const [checkingIdea, setCheckingIdea] = useState(false);
  const [ideaError, setIdeaError] = useState('');
  const [pasteShaking, setPasteShaking] = useState(false);
  const [pasteNotice, setPasteNotice] = useState(false);
  const [feedback, setFeedback] = useState<{
    scorePercent: number;
    passed: boolean;
    messageVi: string;
    modelAnswerEn?: string;
  } | null>(null);
  const [finished, setFinished] = useState<boolean>(() => Boolean(reviewState?.passed90));
  const [savingDecision, setSavingDecision] = useState(false);
  const [decisionMessage, setDecisionMessage] = useState('');
  const activeSpeech = useActiveSpeech();

  const mastery = useMemo(
    () => evaluateAllTopicsBandMastery(learner, allRequiredTopics),
    [learner, allRequiredTopics]
  );

  const allowedNextBands = useMemo(
    () => (learner.targetBand < 9.0 ? getAllowedTargetBands(learner.targetBand) : []),
    [learner.targetBand]
  );
  const [selectedNextBand, setSelectedNextBand] = useState<number>(
    allowedNextBands[0] ?? Math.min(9.0, learner.targetBand + 0.5)
  );
  const nextTierProfile = useMemo(
    () => getBandTierProfile(selectedNextBand),
    [selectedNextBand]
  );

  const currentItem = items[qIdx];

  const finalPercent = useMemo(() => {
    if (scores.length === 0) return reviewState?.lastScorePercent ?? 0;
    const sum = scores.reduce((acc, s) => acc + s, 0);
    return Math.round(sum / scores.length);
  }, [scores, reviewState?.lastScorePercent]);

  const passed90 = finalPercent > 90;

  const handleRestartChallenge = () => {
    setItems(buildMixedChallenge(topic, approach));
    setQIdx(0);
    setScores([]);
    setSelectedMc(null);
    setTypedInput('');
    setIdeaTranslation('');
    setFeedback(null);
    setIdeaError('');
    setFinished(false);
    setDecisionMessage('');
  };

  const triggerPasteBlock = (e: React.ClipboardEvent | React.DragEvent) => {
    e.preventDefault();
    setPasteShaking(true);
    setPasteNotice(true);
    setTimeout(() => setPasteShaking(false), 450);
    setTimeout(() => setPasteNotice(false), 4000);
  };

  const handlePickMc = (opt: string) => {
    if (!currentItem || currentItem.kind !== 'vocab_mc' || feedback) return;
    setSelectedMc(opt);
    const ok = opt === currentItem.vocab.meaningVi;
    if (ok) {
      playSuccessChime(false);
      setFeedback({
        scorePercent: 100,
        passed: true,
        messageVi: `Chính xác! "${currentItem.vocab.term}" = ${currentItem.vocab.meaningVi}`,
      });
      setScores((prev) => [...prev, 100]);
    } else {
      playErrorTone(false);
      setFeedback({
        scorePercent: 0,
        passed: false,
        messageVi: `Chưa đúng. Đáp án đúng là: ${currentItem.vocab.meaningVi}`,
      });
      setScores((prev) => [...prev, 0]);
    }
  };

  const handleSubmitTyping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem || currentItem.kind !== 'vocab_typing' || feedback || !typedInput.trim()) return;
    const ok = normalizeAnswer(typedInput) === normalizeAnswer(currentItem.vocab.term);
    if (ok) {
      playSuccessChime(false);
      setFeedback({
        scorePercent: 100,
        passed: true,
        messageVi: `Tuyệt vời! Chính xác cụm "${currentItem.vocab.term}".`,
      });
      setScores((prev) => [...prev, 100]);
    } else {
      playErrorTone(false);
      setFeedback({
        scorePercent: 0,
        passed: false,
        messageVi: `Chưa đúng. Cụm từ chính xác là: "${currentItem.vocab.term}"`,
      });
      setScores((prev) => [...prev, 0]);
    }
  };

  const handleCheckIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem || currentItem.kind !== 'idea_translation' || feedback) return;
    setIdeaError('');
    if (ideaTranslation.trim().split(/\s+/).filter(Boolean).length < 6) {
      setIdeaError('Vui lòng gõ đầy đủ câu tiếng Anh (tối thiểu 6 từ).');
      return;
    }

    setCheckingIdea(true);
    try {
      const res = await fetch('/api/ai/check-idea-translation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          promptEn: topic.promptEn,
          vietnameseIdea: currentItem.vietnameseIdea,
          learnerTranslationEn: ideaTranslation.trim(),
          targetVocabTerms: topic.vocabList.map((v) => v.term),
          targetBand: learner.targetBand,
        }),
      });
      const data = await parseJsonResponse<{
        result?: {
          scorePercent: number;
          passed: boolean;
          feedbackVi: string;
          modelAnswerEn: string;
        };
        error?: string;
      }>(res);
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Không thể chấm bản dịch ý tưởng.');
      }
      const r = data.result;
      if (r.scorePercent >= 85) {
        playSuccessChime(false);
      } else {
        playErrorTone(false);
      }
      setFeedback({
        scorePercent: r.scorePercent,
        passed: r.passed,
        messageVi: r.feedbackVi,
        modelAnswerEn: r.modelAnswerEn,
      });
      setScores((prev) => [...prev, r.scorePercent]);
    } catch (err) {
      setIdeaError(err instanceof Error ? err.message : 'Lỗi kết nối máy chủ chấm bài.');
    } finally {
      setCheckingIdea(false);
    }
  };

  const handleNext = () => {
    if (qIdx < items.length - 1) {
      setQIdx((i) => i + 1);
      setSelectedMc(null);
      setTypedInput('');
      setIdeaTranslation('');
      setFeedback(null);
      setIdeaError('');
      return;
    }
    const totalPct =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const isPass = totalPct > 90;
    setFinished(true);
    onSaveAttempt(totalPct, isPass);
    if (isPass) {
      playCelebrateFanfare(false);
    }
  };

  const handleDecision = async (decision: 'stay' | 'level_up') => {
    setSavingDecision(true);
    setDecisionMessage('');
    try {
      await onBandDecision(
        decision,
        decision === 'level_up' ? selectedNextBand : undefined,
        finalPercent
      );
      if (decision === 'stay') {
        setDecisionMessage(
          `Đã lưu lựa chọn: Tiếp tục rèn luyện vững chắc ở Band ${learner.targetBand.toFixed(1)}.`
        );
      }
    } catch (err) {
      setIdeaError(err instanceof Error ? err.message : 'Không thể cập nhật lộ trình Band.');
    } finally {
      setSavingDecision(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Header Banner */}
      <div className="rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-900">
              <Award className="h-3.5 w-3.5" />
              <span>Giai đoạn 08 · Tổng ôn &amp; Kiểm tra Nâng Band</span>
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
              Ôn Tập Từ Vựng &amp; Dịch Ngẫu Nhiên Ý Tưởng Đã Học
            </h2>
            <p className="mt-1 text-sm font-medium text-slate-700">
              Lộ trình hiện tại: <strong className="font-mono text-teal-800">Band {(learner.currentBand ?? 6.0).toFixed(1)} → {learner.targetBand.toFixed(1)}</strong> · Yêu cầu tổng điểm <strong>trên 90%</strong> và đạt <strong>Band {learner.targetBand.toFixed(1)} ở tất cả các dạng bài</strong> để mở khóa chọn Band tiếp theo.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 p-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('challenge')}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'challenge'
                  ? 'bg-white text-violet-900 shadow-xs'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Bài kiểm tra tổng hợp (&gt; 90%)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('review')}
              className={`rounded-xl px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'review'
                  ? 'bg-white text-teal-900 shadow-xs'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Ôn nhanh {topic.vocabList.length} từ đã học
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Type Band Mastery Gate */}
      <div
        className={`rounded-3xl border p-5 sm:p-6 shadow-xs ${
          mastery.allTypesMetBand
            ? 'border-emerald-300 bg-emerald-50/75'
            : 'border-amber-300 bg-amber-50/85'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              {mastery.allTypesMetBand ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
              ) : (
                <Lock className="h-5 w-5 text-amber-700 shrink-0" />
              )}
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                Điều Kiện Mở Khóa Band Mới: Đạt Band {mastery.targetBand.toFixed(1)} Ở Tất Cả Các Dạng ({mastery.completedCount}/{mastery.totalCount})
              </h3>
            </div>
            <p className="mt-1 text-sm font-medium text-slate-700">
              {mastery.allTypesMetBand
                ? `Xuất sắc! Bạn đã hoàn thành bài Tự viết độc lập (Giai đoạn 06) và đạt tối thiểu Band ${mastery.targetBand.toFixed(1)} ở toàn bộ ${mastery.totalCount} dạng bài.`
                : `Lưu ý: Học viên phải hoàn thành Giai đoạn 06 và đạt tối thiểu Band ${mastery.targetBand.toFixed(1)} ở tất cả ${mastery.totalCount} dạng bài mới có thể lên level chọn Band mới.`}
            </p>
          </div>
          <span
            className={`rounded-full px-3.5 py-1 font-mono text-xs font-extrabold ${
              mastery.allTypesMetBand
                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                : 'bg-amber-100 text-amber-900 border border-amber-300'
            }`}
          >
            {mastery.completedCount}/{mastery.totalCount} Dạng Đạt Band
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {mastery.items.map((item) => {
            const isCurrent = item.topicId === topic.id;
            return (
              <div
                key={item.topicId}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  item.metTargetBand
                    ? 'border-emerald-200 bg-white/95'
                    : 'border-amber-200 bg-white/95'
                } ${isCurrent ? 'ring-2 ring-teal-500/40' : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-violet-800">
                      {item.questionTypeVi}
                    </span>
                    {item.metTargetBand ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-emerald-900">
                        Band {item.achievedBand?.toFixed(1)} ✓
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-amber-900">
                        {item.achievedBand !== null
                          ? `Hiện ${item.achievedBand.toFixed(1)} / ${mastery.targetBand.toFixed(1)}`
                          : `${item.completedStepsCount}/${item.totalStepsCount} bước`}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-slate-900">{item.titleVi}</p>
                  {item.examSourceVi && (
                    <p className="mt-1 text-[11px] font-semibold text-indigo-800">
                      Nguồn đề: {item.examSourceVi}
                    </p>
                  )}
                  {!item.metTargetBand && item.missingRequirementsVi.length > 0 && (
                    <p className="mt-1.5 rounded-lg border border-amber-200 bg-amber-50/90 px-2.5 py-1 text-[11px] font-bold text-amber-950">
                      Thiếu: {item.missingRequirementsVi[0]}
                    </p>
                  )}
                </div>

                {!item.metTargetBand ? (
                  <button
                    type="button"
                    onClick={() => onSelectTopic(item.topicId)}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-amber-700 cursor-pointer"
                  >
                    <span>Luyện dạng bài này</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelectTopic(item.topicId)}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 cursor-pointer"
                  >
                    <span>{isCurrent ? 'Đang xem dạng này' : 'Xem lại dạng bài này'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {!mastery.allTypesMetBand && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs sm:text-sm font-bold text-rose-950">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
            <span>
              Chế độ chuyển level đang bị khóa: Học viên bắt buộc phải hoàn thành đủ {mastery.totalCount}/{mastery.totalCount} dạng bài (đủ cả Nền tảng 01 → 02 và Giai đoạn 01 → 06 đạt tối thiểu Band {mastery.targetBand.toFixed(1)}) mới được phép chuyển sang level cao hơn.
            </span>
          </div>
        )}

        {learner.levelHistory && learner.levelHistory.length > 0 && (
          <div className="mt-5 rounded-2xl border border-teal-200 bg-white/95 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-900">
                <TrendingUp className="h-4 w-4 text-teal-700" />
                <span>Lịch sử các Level đã hoàn thành trọn vẹn (5/5 dạng) &amp; nâng bậc</span>
              </div>
            </div>
            <div className="space-y-3">
              {learner.levelHistory.map((rec, idx) => (
                <div
                  key={`${rec.tierKey}-${idx}`}
                  className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-2.5 py-1 font-mono text-white">
                      Level Band {rec.fromBand.toFixed(1)} → {rec.toBand.toFixed(1)} ✓
                    </span>
                    <span>
                      Đạt đủ {rec.completedTopics.length}/5 dạng bài · Điểm kiểm tra tổng hợp: {rec.stage08ScorePercent}%
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    {rec.completedTopics.map((ct) => (
                      <button
                        key={ct.topicId}
                        type="button"
                        onClick={() => onSelectTopic(ct.topicId)}
                        className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-white p-2.5 text-left transition hover:border-emerald-400 hover:bg-emerald-50/70 cursor-pointer"
                      >
                        <span className="text-[10px] font-extrabold uppercase text-violet-800 line-clamp-1">
                          {ct.questionTypeVi}
                        </span>
                        <span className="mt-0.5 text-xs font-bold text-slate-900 line-clamp-2">
                          {ct.titleVi}
                        </span>
                        <span className="mt-1 font-mono text-[11px] font-extrabold text-emerald-800">
                          Band {ct.achievedBand.toFixed(1)} ✓
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: Quick Vocabulary Review */}
      {activeTab === 'review' && (
        <div className="rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                Kho Từ Vựng &amp; Collocations Cấp Độ Band {learner.targetBand.toFixed(1)} ({topic.vocabList.length} mục)
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-600">
                Nghe lại phát âm chậm rõ Anh–Anh / Anh–Mỹ và rà soát nghĩa trước khi làm bài kiểm tra.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('challenge')}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-teal-800 cursor-pointer"
            >
              <span>Làm bài kiểm tra ngay</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {topic.vocabList.map((v) => (
              <div
                key={v.id}
                className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-[#FFFDF9] p-4.5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-extrabold text-slate-950">
                      {v.stt}. {v.term}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(() => {
                        const ukKey = `s08-rev-${v.id}-en-GB`;
                        const usKey = `s08-rev-${v.id}-en-US`;
                        const isUk = activeSpeech.key === ukKey;
                        const isUs = activeSpeech.key === usKey;
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() => speakEnglish(v.term, 'en-GB', undefined, undefined, 0.85, ukKey)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                                isUk
                                  ? 'border-teal-700 bg-teal-700 text-white shadow-xs ring-2 ring-teal-200 animate-pulse'
                                  : 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                              }`}
                            >
                              <Volume2 className="h-3 w-3" /> {isUk ? 'UK...' : 'UK'}
                            </button>
                            <button
                              type="button"
                              onClick={() => speakEnglish(v.term, 'en-US', undefined, undefined, 0.85, usKey)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                                isUs
                                  ? 'border-violet-700 bg-violet-700 text-white shadow-xs ring-2 ring-violet-200 animate-pulse'
                                  : 'border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100'
                              }`}
                            >
                              <Volume2 className="h-3 w-3" /> {isUs ? 'US...' : 'US'}
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-800">{v.ipa}</span>
                    <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-violet-900">
                      {v.pos}
                    </span>
                  </div>
                  <div className="mt-2 text-[15px] font-bold text-indigo-950">{v.meaningVi}</div>
                </div>
                <div className="mt-2.5 border-t border-teal-100 pt-2 font-prompt text-[15px] text-slate-800">
                  “{v.exampleEn}”
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Mixed Vocabulary + Random Idea Translation Challenge */}
      {activeTab === 'challenge' && (
        <div className="rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs sm:p-8">
          {!finished && currentItem ? (
            <div className="mx-auto max-w-3xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-700">
                <span>
                  Thử thách {qIdx + 1}/{items.length} ·{' '}
                  {currentItem.kind === 'idea_translation'
                    ? 'Dịch ngẫu nhiên Ý tưởng PEEL đã học (01–05)'
                    : currentItem.kind === 'vocab_mc'
                      ? 'Trắc nghiệm Từ vựng đã học'
                      : 'Gõ chính xác Collocation tiếng Anh'}
                </span>
                <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 font-mono text-xs font-extrabold text-teal-900">
                  Điểm trung bình hiện tại:{' '}
                  {scores.length > 0
                    ? `${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}%`
                    : '—'}
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-600 to-violet-600 transition-all duration-300"
                  style={{ width: `${((qIdx + 1) / items.length) * 100}%` }}
                />
              </div>

              {currentItem.kind === 'vocab_mc' && (
                <div className="space-y-4 rounded-2xl border border-teal-200 bg-[#FFFDF9] p-6">
                  <div className="text-sm font-bold text-slate-700">
                    Chọn nghĩa tiếng Việt chuẩn cho cụm từ sau:
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-2xl font-extrabold text-slate-950">
                        {currentItem.vocab.term}
                      </div>
                      <div className="mt-1 font-mono text-sm font-bold text-teal-800">
                        {currentItem.vocab.ipa} · {currentItem.vocab.pos}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {(() => {
                        const ukKey = `s08-mc-${currentItem.id}-en-GB`;
                        const usKey = `s08-mc-${currentItem.id}-en-US`;
                        const isUk = activeSpeech.key === ukKey;
                        const isUs = activeSpeech.key === usKey;
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                speakEnglish(currentItem.vocab.term, 'en-GB', undefined, undefined, 0.85, ukKey)
                              }
                              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                                isUk
                                  ? 'border-teal-700 bg-teal-700 text-white shadow-xs ring-2 ring-teal-200 animate-pulse'
                                  : 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                              }`}
                            >
                              <Volume2 className="h-3.5 w-3.5" /> {isUk ? 'Đang đọc UK...' : 'UK'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                speakEnglish(currentItem.vocab.term, 'en-US', undefined, undefined, 0.85, usKey)
                              }
                              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                                isUs
                                  ? 'border-violet-700 bg-violet-700 text-white shadow-xs ring-2 ring-violet-200 animate-pulse'
                                  : 'border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100'
                              }`}
                            >
                              <Volume2 className="h-3.5 w-3.5" /> {isUs ? 'Đang đọc US...' : 'US'}
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 pt-2">
                    {currentItem.options.map((opt) => {
                      const isRight = opt === currentItem.vocab.meaningVi;
                      const isPicked = selectedMc === opt;
                      let cls =
                        'border-teal-200 bg-white text-slate-900 hover:border-teal-500 hover:bg-teal-50/70';
                      if (feedback) {
                        if (isRight) cls = 'border-emerald-400 bg-emerald-100 text-emerald-950';
                        else if (isPicked) cls = 'border-rose-400 bg-rose-100 text-rose-950';
                        else cls = 'border-slate-200 bg-white opacity-55';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={Boolean(feedback)}
                          onClick={() => handlePickMc(opt)}
                          className={`rounded-2xl border px-5 py-3.5 text-left text-[15px] font-bold transition cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentItem.kind === 'vocab_typing' && (
                <form
                  onSubmit={handleSubmitTyping}
                  className="space-y-4 rounded-2xl border border-violet-200 bg-[#FFFDF9] p-6"
                >
                  <div className="text-sm font-bold text-slate-700">
                    Gõ chính xác cụm từ tiếng Anh tương ứng với nghĩa sau:
                  </div>
                  <div className="text-2xl font-extrabold text-indigo-950">
                    {currentItem.vocab.meaningVi}
                  </div>
                  <div className="text-sm font-semibold text-slate-700">
                    Gợi ý: {currentItem.vocab.pos} · bắt đầu bằng{' '}
                    <span className="font-mono font-bold text-slate-950">
                      “{currentItem.vocab.term.slice(0, 2)}…”
                    </span>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      disabled={Boolean(feedback)}
                      value={typedInput}
                      onChange={(e) => setTypedInput(e.target.value)}
                      placeholder="Nhập cụm collocation tiếng Anh..."
                      className="flex-1 rounded-2xl border border-violet-200 bg-white px-4 py-3.5 font-mono text-base font-semibold text-slate-950 outline-none focus:border-violet-600"
                    />
                    {!feedback && (
                      <button
                        type="submit"
                        className="rounded-xl bg-violet-700 px-6 py-3.5 text-sm font-bold text-white hover:bg-violet-800 cursor-pointer"
                      >
                        Kiểm tra
                      </button>
                    )}
                  </div>
                </form>
              )}

              {currentItem.kind === 'idea_translation' && (
                <form
                  onSubmit={handleCheckIdea}
                  className={`space-y-4 rounded-2xl border bg-[#FFFDF9] p-6 transition ${
                    pasteShaking
                      ? 'animate-berry-shake border-rose-500 ring-4 ring-rose-100'
                      : 'border-amber-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 text-[11px] font-extrabold uppercase text-amber-900">
                      {currentItem.labelVi}
                    </span>
                    <span className="text-xs font-bold text-slate-600">
                      Chống dán (Paste Blocked) · Chấm chuẩn Band {learner.targetBand.toFixed(1)}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-4.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                      Ý tưởng Tiếng Việt cần dịch ngẫu nhiên lại:
                    </div>
                    <p className="mt-1.5 text-[16px] font-bold leading-[1.75] text-indigo-950">
                      {currentItem.vietnameseIdea}
                    </p>
                  </div>

                  {pasteNotice && (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-100 px-4 py-2.5 text-xs font-bold text-rose-900">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>Hệ thống chặn thao tác Dán! Hãy tự dịch lại để kiểm tra phản xạ thật.</span>
                    </div>
                  )}

                  <textarea
                    rows={4}
                    disabled={Boolean(feedback) || checkingIdea}
                    value={ideaTranslation}
                    onChange={(e) => setIdeaTranslation(e.target.value)}
                    onPaste={triggerPasteBlock}
                    onDrop={triggerPasteBlock}
                    placeholder="Viết lại câu/đoạn tiếng Anh học thuật diễn đạt trọn vẹn ý tưởng trên..."
                    className="w-full rounded-2xl border border-teal-200 bg-white p-4 text-base font-medium leading-relaxed text-slate-900 outline-none focus:border-teal-600"
                  />

                  {ideaError && (
                    <div className="rounded-xl border border-rose-300 bg-rose-100 px-4 py-2.5 text-sm font-semibold text-rose-900">
                      {ideaError}
                    </div>
                  )}

                  {!feedback && (
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={checkingIdea}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
                      >
                        {checkingIdea ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Đang chấm câu dịch...</span>
                          </>
                        ) : (
                          <span>Chấm điểm câu dịch này</span>
                        )}
                      </button>
                    </div>
                  )}
                </form>
              )}

              {feedback && (
                <div
                  className={`space-y-3 rounded-2xl border p-5 animate-gentle-pop ${
                    feedback.passed
                      ? 'border-emerald-300 bg-emerald-100/80 text-emerald-950'
                      : 'border-rose-300 bg-rose-100/80 text-rose-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-extrabold">
                      <CheckCircle2 className="h-5 w-5 shrink-0" />
                      <span>
                        Đánh giá: {feedback.scorePercent}% · {feedback.messageVi}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-slate-900 shadow-xs hover:bg-slate-50 cursor-pointer"
                    >
                      <span>{qIdx < items.length - 1 ? 'Thử thách tiếp theo' : 'Xem kết quả tổng hợp'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                  {feedback.modelAnswerEn && (
                    <div className="rounded-xl border border-white/80 bg-white/90 p-3.5 text-sm">
                      <div className="text-[11px] font-extrabold uppercase text-teal-800">
                        Câu tham khảo chuẩn Band {learner.targetBand.toFixed(1)}:
                      </div>
                      <div className="mt-1 font-prompt text-[16px] font-medium text-slate-950">
                        {feedback.modelAnswerEn}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Final Result + >90% Gate & Level-Up Choice */
            <div className="mx-auto max-w-3xl space-y-6 animate-gentle-pop">
              <div
                className={`rounded-3xl border p-8 text-center ${
                  passed90
                    ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 via-[#FFFDF9] to-violet-50'
                    : 'border-rose-300 bg-rose-50/70'
                }`}
              >
                <div className="font-mono text-5xl font-extrabold text-slate-950">
                  {finalPercent}%
                </div>
                <h3
                  className={`mt-2 text-2xl font-extrabold ${
                    passed90 ? 'text-emerald-900' : 'text-rose-900'
                  }`}
                >
                  {passed90
                    ? 'Xuất sắc! Bạn đã vượt ngưỡng > 90% năng lực tổng hợp'
                    : 'Chưa vượt ngưỡng > 90% — Hãy ôn tập và thử lại'}
                </h3>
                <p className="mt-2 text-[15px] font-medium text-slate-800">
                  {passed90
                    ? `Bạn đã làm chủ vững chắc từ vựng & tư duy diễn đạt ở Band ${learner.targetBand.toFixed(1)}. Hãy chọn hướng đi tiếp theo bên dưới.`
                    : `Điểm hiện tại là ${finalPercent}%. Cần đạt trên 90% (tối thiểu 91%) để mở khóa quyền nâng lên Band cao hơn.`}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleRestartChallenge}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-5 py-3 text-xs font-bold text-slate-800 hover:bg-teal-50 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Làm đề kiểm tra ngẫu nhiên khác</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('review')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-5 py-3 text-xs font-bold text-violet-900 hover:bg-violet-100 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Xem lại bảng từ vựng</span>
                  </button>
                </div>
              </div>

              {passed90 && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {/* Choice A: Stay at current band */}
                  <div className="flex flex-col justify-between rounded-3xl border border-teal-200 bg-[#FFFDF9] p-6">
                    <div>
                      <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-[10px] font-extrabold uppercase text-teal-800">
                        Lựa chọn 01
                      </span>
                      <h4 className="mt-2.5 text-lg font-extrabold text-slate-900">
                        Tiếp tục ôn lại ở trình độ hiện tại
                      </h4>
                      <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
                        Giữ mục tiêu <strong>Band {learner.targetBand.toFixed(1)}</strong> để luyện thêm các đề bài khác hoặc hoàn thiện tốc độ viết trước khi tăng Band.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={savingDecision}
                      onClick={() => handleDecision('stay').then(onGoBackPractice)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-5 py-3 text-sm font-bold text-teal-900 transition hover:bg-teal-100 cursor-pointer"
                    >
                      <span>Tiếp tục ở Band {learner.targetBand.toFixed(1)}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Choice B: Level Up to Next Band */}
                  <div
                    className={`flex flex-col justify-between rounded-3xl border p-6 ${
                      mastery.allTypesMetBand
                        ? 'border-violet-300 bg-gradient-to-br from-violet-50/80 to-[#FFFDF9]'
                        : 'border-slate-200 bg-slate-50/90'
                    }`}
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-white px-3 py-0.5 text-[10px] font-extrabold uppercase text-violet-900">
                        {mastery.allTypesMetBand ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <Lock className="h-3 w-3 text-amber-700" />
                        )}
                        <span>
                          {mastery.allTypesMetBand
                            ? 'Lựa chọn 02 · Nâng Band'
                            : `Lựa chọn 02 · Đang khóa (${mastery.completedCount}/${mastery.totalCount} dạng)`}
                        </span>
                      </span>
                      <h4 className="mt-2.5 text-lg font-extrabold text-slate-900">
                        {learner.targetBand >= 9.0
                          ? 'Đã chạm trần IELTS Band 9.0'
                          : 'Nâng cấp lên Band điểm tiếp theo'}
                      </h4>

                      {!mastery.allTypesMetBand ? (
                        <div className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-medium leading-relaxed text-amber-950">
                          Bạn cần hoàn thành bài Tự viết độc lập và đạt tối thiểu{' '}
                          <strong>Band {mastery.targetBand.toFixed(1)}</strong> ở{' '}
                          <strong>tất cả {mastery.totalCount} dạng bài</strong> (hiện đạt{' '}
                          <strong>
                            {mastery.completedCount}/{mastery.totalCount}
                          </strong>
                          ) thì mới có thể mở khóa chọn Band mới.
                        </div>
                      ) : learner.targetBand < 9.0 ? (
                        <>
                          <p className="mt-1.5 text-xs font-semibold text-slate-700">
                            {getBandStepRuleDescription(learner.targetBand)}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {allowedNextBands.map((b) => (
                              <button
                                key={b}
                                type="button"
                                onClick={() => setSelectedNextBand(b)}
                                className={`rounded-xl px-4 py-2 font-mono text-sm font-bold transition cursor-pointer ${
                                  selectedNextBand === b
                                    ? 'bg-violet-700 text-white shadow-sm'
                                    : 'border border-violet-200 bg-white text-violet-900 hover:bg-violet-50'
                                }`}
                              >
                                Band {b.toFixed(1)}
                              </button>
                            ))}
                          </div>
                          <div className="mt-3 rounded-2xl border border-violet-200 bg-white p-3.5 text-xs leading-relaxed text-slate-800">
                            <div className="font-extrabold text-violet-900">
                              Mở khóa {nextTierProfile.vocabCount} từ vựng &amp; cấu trúc mới:
                            </div>
                            <div className="mt-1">{nextTierProfile.lexicalNoteVi}</div>
                          </div>
                        </>
                      ) : (
                        <p className="mt-2 text-sm font-medium text-slate-700">
                          Bạn đã hoàn thành cấp độ cao nhất (Band 9.0). Hãy tiếp tục thử sức với kho đề mới!
                        </p>
                      )}
                    </div>

                    {learner.targetBand < 9.0 && (
                      <button
                        type="button"
                        disabled={savingDecision || !mastery.allTypesMetBand}
                        onClick={() => handleDecision('level_up')}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 cursor-pointer"
                      >
                        {mastery.allTypesMetBand ? (
                          <Sparkles className="h-4 w-4" />
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                        <span>
                          {!mastery.allTypesMetBand
                            ? `Hoàn thành đủ ${mastery.totalCount}/${mastery.totalCount} dạng để mở khóa`
                            : savingDecision
                              ? 'Đang nâng cấp hồ sơ...'
                              : `Nâng cấp lên Band ${selectedNextBand.toFixed(1)}`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {decisionMessage && (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-100 px-5 py-3 text-center text-sm font-bold text-emerald-950">
                  {decisionMessage}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
