import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  NotebookPen,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type { IELTSTopic, Stage00BProgress, VocabItem } from '../types';
import { playCelebrateFanfare, playErrorTone, playSuccessChime, speakEnglish } from '../utils/audio';
import { useActiveSpeech } from '../hooks/useActiveSpeech';
import { getBandTierProfile } from '../utils/bandRules';

interface Stage00BProps {
  topic: IELTSTopic;
  progress: Stage00BProgress;
  targetBand: number;
  onUpdateProgress: (next: Stage00BProgress) => void;
  onUnlockStage01: () => void;
}

type QuizQuestion = {
  vocab: VocabItem;
  mode: 'mc' | 'typing';
  options?: string[];
};

function normalizeAnswer(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildQuizRound(vocabList: VocabItem[], targetIds?: string[]): QuizQuestion[] {
  const pool =
    targetIds && targetIds.length > 0
      ? vocabList.filter((v) => targetIds.includes(v.id))
      : vocabList;

  return pool.map((vocab, idx) => {
    const mode: 'mc' | 'typing' = idx % 2 === 0 ? 'mc' : 'typing';
    if (mode === 'mc') {
      const distractors = vocabList
        .filter((other) => other.id !== vocab.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map((d) => d.meaningVi);
      const options = [vocab.meaningVi, ...distractors].sort(() => Math.random() - 0.5);
      return { vocab, mode, options };
    }
    return { vocab, mode };
  });
}

function renderHighlightedSentence(sentence: string, term: string): React.ReactNode {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = sentence.split(regex);
  return parts.map((part, idx) => {
    if (part.toLowerCase() === term.toLowerCase()) {
      return (
        <mark
          key={idx}
          className="rounded-md bg-teal-100/90 px-1.5 py-0.5 font-bold text-teal-950"
        >
          {part}
        </mark>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export const Stage00B: React.FC<Stage00BProps> = ({
  topic,
  progress,
  targetBand,
  onUpdateProgress,
  onUnlockStage01,
}) => {
  const tierProfile = getBandTierProfile(targetBand);
  const initialStep = progress.quizPassed100
    ? 3
    : progress.flashcardsCompleted
      ? 3
      : progress.copiedToNotebook
        ? 2
        : 1;

  const [step, setStep] = useState<1 | 2 | 3>(initialStep);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [speechRate, setSpeechRate] = useState<0.75 | 0.85 | 1.0>(0.85);
  const [muted, setMuted] = useState(false);
  const activeSpeech = useActiveSpeech();

  // Step 3 Quiz State
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(() =>
    buildQuizRound(
      topic.vocabList,
      progress.unmasteredIds.length > 0 ? progress.unmasteredIds : undefined
    )
  );
  const [qIndex, setQIndex] = useState(0);
  const [typedInput, setTypedInput] = useState('');
  const [selectedMc, setSelectedMc] = useState<string | null>(null);
  const [answerFeedback, setAnswerFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [roundMissedIds, setRoundMissedIds] = useState<string[]>([]);
  const [roundFinished, setRoundFinished] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const currentVocab = topic.vocabList[cardIndex] || topic.vocabList[0];

  const masteredCount = useMemo(
    () => topic.vocabList.filter((v) => progress.flashcardStatus[v.id] === 'mastered').length,
    [topic.vocabList, progress.flashcardStatus]
  );

  const reviewedCount = useMemo(
    () => topic.vocabList.filter((v) => Boolean(progress.flashcardStatus[v.id])).length,
    [topic.vocabList, progress.flashcardStatus]
  );

  const handleSpeak = (
    text: string,
    accent: 'en-GB' | 'en-US',
    speechKey: string,
    e?: React.MouseEvent
  ) => {
    e?.stopPropagation();
    speakEnglish(text, accent, undefined, undefined, speechRate, speechKey);
  };

  const handleConfirmNotebook = () => {
    onUpdateProgress({
      ...progress,
      copiedToNotebook: true,
    });
    setStep(2);
  };

  const handleMarkCard = (status: 'mastered' | 'review') => {
    const nextMap = {
      ...progress.flashcardStatus,
      [currentVocab.id]: status,
    };
    const allReviewed = topic.vocabList.every((v) => Boolean(nextMap[v.id]));
    onUpdateProgress({
      ...progress,
      flashcardStatus: nextMap,
      flashcardsCompleted: progress.flashcardsCompleted || allReviewed,
    });
    setIsFlipped(false);
    if (cardIndex < topic.vocabList.length - 1) {
      setCardIndex((i) => i + 1);
    }
  };

  const handleFinishFlashcards = () => {
    onUpdateProgress({
      ...progress,
      flashcardsCompleted: true,
    });
    setQuizQuestions(buildQuizRound(topic.vocabList));
    setQIndex(0);
    setRoundMissedIds([]);
    setRoundFinished(false);
    setAnswerFeedback(null);
    setSelectedMc(null);
    setTypedInput('');
    setStep(3);
  };

  const currentQ = quizQuestions[qIndex];

  const recordOutcome = (isCorrect: boolean) => {
    if (!currentQ) return;
    if (isCorrect) {
      playSuccessChime(muted);
      setAnswerFeedback('correct');
    } else {
      playErrorTone(muted);
      setAnswerFeedback('wrong');
      setRoundMissedIds((prev) =>
        prev.includes(currentQ.vocab.id) ? prev : [...prev, currentQ.vocab.id]
      );
    }
  };

  const handleSelectMc = (option: string) => {
    if (answerFeedback !== null || !currentQ) return;
    setSelectedMc(option);
    recordOutcome(option === currentQ.vocab.meaningVi);
  };

  const handleSubmitTyping = (e: React.FormEvent) => {
    e.preventDefault();
    if (answerFeedback !== null || !currentQ || !typedInput.trim()) return;
    const isCorrect = normalizeAnswer(typedInput) === normalizeAnswer(currentQ.vocab.term);
    recordOutcome(isCorrect);
  };

  const handleNextQuestion = () => {
    if (qIndex < quizQuestions.length - 1) {
      setQIndex((i) => i + 1);
      setAnswerFeedback(null);
      setSelectedMc(null);
      setTypedInput('');
      return;
    }

    const finalMissed = roundMissedIds;
    const passed100 = finalMissed.length === 0;
    setRoundFinished(true);

    onUpdateProgress({
      ...progress,
      unmasteredIds: finalMissed,
      quizPassed100: progress.quizPassed100 || passed100,
      quizAttempts: progress.quizAttempts + 1,
    });

    if (passed100) {
      setCelebrating(true);
      playCelebrateFanfare(muted);
    }
  };

  const handleRetryUnmastered = () => {
    const targetIds = roundMissedIds.length > 0 ? roundMissedIds : progress.unmasteredIds;
    setQuizQuestions(buildQuizRound(topic.vocabList, targetIds));
    setQIndex(0);
    setRoundMissedIds([]);
    setRoundFinished(false);
    setAnswerFeedback(null);
    setSelectedMc(null);
    setTypedInput('');
    setCelebrating(false);
  };

  const handleRestartFullQuiz = () => {
    setQuizQuestions(buildQuizRound(topic.vocabList));
    setQIndex(0);
    setRoundMissedIds([]);
    setRoundFinished(false);
    setAnswerFeedback(null);
    setSelectedMc(null);
    setTypedInput('');
    setCelebrating(false);
  };

  const quizMasteredCount = Math.max(0, quizQuestions.length - roundMissedIds.length);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Stage Title & Sub-step Navigation Tabs + Audio Speed Control */}
      <div className="rounded-3xl border border-teal-200 bg-white/95 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex rounded-full bg-teal-100 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-900">
              GIAI ĐOẠN NỀN TẢNG 02 • KIẾN THỨC CHỦ ĐỀ, BẢNG TỪ VỰNG, FLASHCARDS UK/US &amp; QUIZ 100%
            </span>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 p-1">
            <Gauge className="ml-1.5 h-3.5 w-3.5 text-violet-800" />
            <button
              type="button"
              onClick={() => setSpeechRate(0.75)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                speechRate === 0.75
                  ? 'bg-white text-violet-900 shadow-xs'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Chậm kỹ (0.75x)
            </button>
            <button
              type="button"
              onClick={() => setSpeechRate(0.85)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                speechRate === 0.85
                  ? 'bg-white text-violet-900 shadow-xs'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Chuẩn nghe (0.85x)
            </button>
            <button
              type="button"
              onClick={() => setSpeechRate(1.0)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                speechRate === 1.0
                  ? 'bg-white text-violet-900 shadow-xs'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              Tự nhiên (1.0x)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-teal-100 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`rounded-xl px-4 py-2.5 text-xs font-bold transition hover:-translate-y-0.5 cursor-pointer ${
                step === 1
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
              }`}
            >
              Bước 1 · Kiến thức &amp; Bảng từ vựng
            </button>

            <button
              type="button"
              disabled={!progress.copiedToNotebook}
              onClick={() => setStep(2)}
              className={`rounded-xl px-4 py-2.5 text-xs font-bold transition hover:-translate-y-0.5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                step === 2
                  ? 'bg-violet-700 text-white shadow-sm'
                  : 'border border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100'
              }`}
            >
              Bước 2 · Flashcards UK / US
            </button>

            <button
              type="button"
              disabled={!progress.flashcardsCompleted}
              onClick={() => setStep(3)}
              className={`rounded-xl px-4 py-2.5 text-xs font-bold transition hover:-translate-y-0.5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 ${
                step === 3
                  ? 'bg-rose-700 text-white shadow-sm'
                  : 'border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
              }`}
            >
              Bước 3 · Kiểm tra đạt 100%
            </button>
          </div>

          {progress.quizPassed100 ? (
            <span className="rounded-full border border-emerald-300 bg-emerald-100 px-3.5 py-1 text-xs font-extrabold text-emerald-800">
              ✓ Đã đạt 100% Từ vựng
            </span>
          ) : (
            <span className="text-xs font-bold text-slate-700">
              Hoàn thành đủ 3 bước để mở khóa Giai đoạn 01
            </span>
          )}
        </div>
      </div>

      {/* STEP 1: Kiến thức chủ đề (3 Góc nhìn) & Bảng 4 cột ghi chép vở */}
      {step === 1 && (
        <div className="space-y-6 animate-fade-slide-up">
          {/* Background Knowledge Gradient Box */}
          <div className="rounded-3xl border-2 border-teal-200 bg-gradient-to-br from-teal-50/90 via-white to-violet-50/80 p-5 sm:p-7 shadow-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
              <BookMarked className="h-3.5 w-3.5" />
              <span>Kiến thức nền chủ đề</span>
            </span>
            <h3 className="mt-2.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {topic.backgroundKnowledgeVi.title}
            </h3>
            <p className="mt-2.5 text-[16px] font-medium leading-relaxed text-slate-800">
              {topic.backgroundKnowledgeVi.summary}
            </p>
            <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
              {topic.backgroundKnowledgeVi.keyFacts.map((fact, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-teal-200/80 bg-white/95 p-4 shadow-2xs"
                >
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                    Góc nhìn 0{idx + 1}
                  </div>
                  <p className="mt-1.5 text-[15px] font-semibold leading-relaxed text-slate-800">
                    {fact}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Column Vocabulary Table */}
          <div className="rounded-3xl border-2 border-violet-200 bg-white p-5 sm:p-7 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-900">
                  Bảng từ vựng trọng tâm · Band {targetBand.toFixed(1)}
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Bảng Từ Vựng &amp; Collocations Ghi Chép Vào Vở
                </h3>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {tierProfile.lexicalNoteVi}
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-xs font-extrabold text-teal-900">
                <NotebookPen className="h-4 w-4" />
                <span>{topic.vocabList.length} mục từ trọng tâm</span>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto rounded-2xl border border-violet-200">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead className="bg-violet-50 text-xs font-extrabold uppercase tracking-wider text-violet-950">
                  <tr>
                    <th className="w-16 px-4 py-4 text-center">STT</th>
                    <th className="w-80 px-4 py-4">Từ / Cụm Collocation • Khung IPA • Từ loại</th>
                    <th className="w-72 px-4 py-4">Nghĩa Tiếng Việt</th>
                    <th className="px-4 py-4">Ứng dụng ngữ cảnh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-violet-100 bg-white">
                  {topic.vocabList.map((item) => (
                    <tr key={item.id} className="transition hover:bg-teal-50/35">
                      <td className="px-4 py-4 text-center align-top">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 font-mono tabular-nums text-sm font-extrabold text-teal-900">
                          {String(item.stt).padStart(2, '0')}
                        </span>
                      </td>
                      <td className="px-4 py-4 align-top">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[17px] font-extrabold text-indigo-950">
                            {item.term}
                          </span>
                          <span className="rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-amber-900">
                            {item.pos}
                          </span>
                        </div>
                        {/* Compact Framed IPA Box */}
                        <div className="mt-2 inline-flex items-center rounded-lg border border-teal-300 bg-teal-50/90 px-2.5 py-1 font-mono text-[13.5px] font-bold text-teal-900 shadow-2xs">
                          {item.ipa}
                        </div>
                        <div className="mt-2.5 flex items-center gap-2">
                          {(() => {
                            const ukKey = `tbl-${item.id}-en-GB`;
                            const usKey = `tbl-${item.id}-en-US`;
                            const isUk = activeSpeech.key === ukKey;
                            const isUs = activeSpeech.key === usKey;
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleSpeak(item.term, 'en-GB', ukKey)}
                                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                                    isUk
                                      ? 'border-teal-700 bg-teal-700 text-white shadow-xs ring-2 ring-teal-200 animate-pulse'
                                      : 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                                  }`}
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                  <span>{isUk ? 'Đang phát UK...' : 'UK'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSpeak(item.term, 'en-US', usKey)}
                                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                                    isUs
                                      ? 'border-violet-700 bg-violet-700 text-white shadow-xs ring-2 ring-violet-200 animate-pulse'
                                      : 'border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100'
                                  }`}
                                >
                                  <Volume2 className="h-3.5 w-3.5" />
                                  <span>{isUs ? 'Đang phát US...' : 'US'}</span>
                                </button>
                              </>
                            );
                          })()}
                        </div>
                      </td>
                      <td className="px-4 py-4 align-top text-[17.5px] sm:text-[18.5px] font-extrabold leading-relaxed text-indigo-950">
                        {item.meaningVi}
                      </td>
                      <td className="px-4 py-4 align-top">
                        <div className="rounded-2xl border border-teal-100 bg-[#FFFDF9] p-3.5">
                          <div className="font-prompt text-[16.5px] italic leading-[1.7] text-slate-900">
                            “{renderHighlightedSentence(item.exampleEn, item.term)}”
                          </div>
                          <div className="mt-2 border-t border-teal-100/80 pt-2 text-[15px] font-bold leading-[1.65] text-indigo-950">
                            <span className="mr-1.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-900">
                              Dịch câu
                            </span>
                            {item.exampleVi}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-4 sm:p-5">
              <div className="text-[15px] font-bold text-amber-950">
                Hãy chép đầy đủ STT, Collocations, phiên âm IPA trong khung và nghĩa tiếng Việt vào vở trước khi luyện Flashcards.
              </div>
              <button
                type="button"
                onClick={handleConfirmNotebook}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-800 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>✓ Tôi Đã Ghi Chép Xong Vào Vở → Luyện Flashcards</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Interactive 3D Flashcards with Clear UK/US Pronunciation */}
      {step === 2 && currentVocab && (
        <div className="rounded-3xl border-2 border-violet-200 bg-white/95 p-6 shadow-xs sm:p-8 animate-fade-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-800">
                Bước 2 · Ôn luyện Flashcards lật thẻ 3D
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                Flashcards Tương Tác &amp; Phát Âm Anh–Anh / Anh–Mỹ
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-700">
                Nhấn vào thẻ để lật xem nghĩa tiếng Việt &amp; ví dụ · Mặc định chuẩn luyện nghe (0.85x, Natural/Neural).
              </p>
            </div>
            <div className="rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 font-mono tabular-nums text-xs font-extrabold text-violet-900">
              Thẻ {cardIndex + 1}/{topic.vocabList.length} · Đã thuộc {masteredCount}/{topic.vocabList.length}
            </div>
          </div>

          {/* Card selector progress bar */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {topic.vocabList.map((v, i) => {
              const st = progress.flashcardStatus[v.id];
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setCardIndex(i);
                    setIsFlipped(false);
                  }}
                  className={`h-3 flex-1 min-w-[20px] rounded-full transition cursor-pointer ${
                    i === cardIndex
                      ? 'bg-violet-700'
                      : st === 'mastered'
                        ? 'bg-emerald-500'
                        : st === 'review'
                          ? 'bg-amber-400'
                          : 'bg-slate-200'
                  }`}
                  title={v.term}
                />
              );
            })}
          </div>

          {/* 3D Flip Card */}
          <div className="mx-auto mt-7 max-w-2xl">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsFlipped((f) => !f);
                }
              }}
              className="perspective-1000 min-h-[300px] h-[320px] w-full cursor-pointer select-none focus:outline-none"
            >
              <div
                className={`preserve-3d relative h-full w-full transition-transform duration-500 ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* FRONT */}
                <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-3xl border-2 border-teal-300 bg-gradient-to-br from-white via-teal-50/70 to-emerald-50 p-7 text-center shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-teal-200 bg-white px-3 py-0.5 font-mono text-xs font-extrabold text-teal-800">
                      #{String(currentVocab.stt).padStart(2, '0')}
                    </span>
                    <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-0.5 text-xs font-extrabold uppercase text-amber-900">
                      {currentVocab.pos}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="text-2xl sm:text-3xl font-black text-indigo-950">
                      {currentVocab.term}
                    </div>
                    <div className="inline-flex items-center rounded-xl border border-teal-300 bg-white px-4 py-1.5 font-mono text-base font-bold text-teal-900 shadow-2xs">
                      {currentVocab.ipa}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {(() => {
                      const ukKey = `fc-front-${currentVocab.id}-en-GB`;
                      const usKey = `fc-front-${currentVocab.id}-en-US`;
                      const isUk = activeSpeech.key === ukKey;
                      const isUs = activeSpeech.key === usKey;
                      return (
                        <>
                          <button
                            type="button"
                            onClick={(e) => handleSpeak(currentVocab.term, 'en-GB', ukKey, e)}
                            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition cursor-pointer ${
                              isUk
                                ? 'border-teal-700 bg-teal-700 text-white shadow-sm ring-2 ring-teal-200 animate-pulse'
                                : 'border-teal-200 bg-white text-teal-800 hover:bg-teal-50'
                            }`}
                          >
                            <Volume2 className="h-4 w-4" />
                            <span>{isUk ? 'Đang phát Anh–Anh (UK)...' : 'Giọng Anh–Anh (UK)'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleSpeak(currentVocab.term, 'en-US', usKey, e)}
                            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition cursor-pointer ${
                              isUs
                                ? 'border-violet-700 bg-violet-700 text-white shadow-sm ring-2 ring-violet-200 animate-pulse'
                                : 'border-violet-200 bg-white text-violet-800 hover:bg-violet-50'
                            }`}
                          >
                            <Volume2 className="h-4 w-4" />
                            <span>{isUs ? 'Đang phát Anh–Mỹ (US)...' : 'Giọng Anh–Mỹ (US)'}</span>
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* BACK */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-violet-300 bg-gradient-to-br from-violet-50 via-white to-pink-50/70 p-7 text-center shadow-sm">
                  <span className="mx-auto rounded-full border border-violet-200 bg-white px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-violet-800">
                    Mặt sau · Nghĩa Tiếng Việt &amp; Ngữ cảnh
                  </span>

                  <div className="space-y-3">
                    <div className="text-xl sm:text-2xl font-extrabold text-violet-950">
                      {currentVocab.meaningVi}
                    </div>
                    <div className="mx-auto max-w-lg rounded-2xl border border-teal-200 bg-white p-4 text-left shadow-xs">
                      <p className="font-prompt text-[16.5px] italic leading-[1.7] text-slate-950">
                        “{renderHighlightedSentence(currentVocab.exampleEn, currentVocab.term)}”
                      </p>
                      <p className="mt-2 border-t border-teal-100 pt-2 text-[15px] font-bold leading-[1.65] text-indigo-950">
                        → {currentVocab.exampleVi}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {(() => {
                      const ukExKey = `fc-ex-${currentVocab.id}-en-GB`;
                      const usExKey = `fc-ex-${currentVocab.id}-en-US`;
                      const isUk = activeSpeech.key === ukExKey;
                      const isUs = activeSpeech.key === usExKey;
                      return (
                        <>
                          <button
                            type="button"
                            onClick={(e) => handleSpeak(currentVocab.exampleEn, 'en-GB', ukExKey, e)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition cursor-pointer ${
                              isUk
                                ? 'border-teal-700 bg-teal-700 text-white shadow-sm ring-2 ring-teal-200 animate-pulse'
                                : 'border-teal-200 bg-white text-teal-800 hover:bg-teal-50'
                            }`}
                          >
                            <Volume2 className="h-4 w-4" />
                            <span>{isUk ? 'Đang đọc ví dụ (UK)...' : 'Nghe câu ví dụ (UK)'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleSpeak(currentVocab.exampleEn, 'en-US', usExKey, e)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition cursor-pointer ${
                              isUs
                                ? 'border-violet-700 bg-violet-700 text-white shadow-sm ring-2 ring-violet-200 animate-pulse'
                                : 'border-violet-200 bg-white text-violet-800 hover:bg-violet-50'
                            }`}
                          >
                            <Volume2 className="h-4 w-4" />
                            <span>{isUs ? 'Đang đọc ví dụ (US)...' : 'Nghe câu ví dụ (US)'}</span>
                          </button>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Card Actions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={cardIndex === 0}
                  onClick={() => {
                    setCardIndex((i) => Math.max(0, i - 1));
                    setIsFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Thẻ trước</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFlipped((f) => !f)}
                  className="inline-flex items-center gap-1 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-bold text-violet-900 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Lật thẻ</span>
                </button>
                <button
                  type="button"
                  disabled={cardIndex === topic.vocabList.length - 1}
                  onClick={() => {
                    setCardIndex((i) => Math.min(topic.vocabList.length - 1, i + 1));
                    setIsFlipped(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  <span>Thẻ tiếp</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleMarkCard('review')}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-100 cursor-pointer"
                >
                  Cần ôn thêm
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkCard('mastered')}
                  className="rounded-xl border border-emerald-300 bg-emerald-100 px-5 py-2 text-xs font-extrabold text-emerald-900 transition hover:bg-emerald-200/70 cursor-pointer"
                >
                  Đã thuộc thẻ này ✓
                </button>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-violet-100 pt-5">
            <div className="text-sm font-medium text-slate-700">
              Đã đánh giá {reviewedCount}/{topic.vocabList.length} thẻ. Bạn có thể chuyển sang làm bài kiểm tra đạt 100%.
            </div>
            <button
              type="button"
              onClick={handleFinishFlashcards}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-800 cursor-pointer"
            >
              <span>✓ Tôi Đã Thuộc → Bắt Đầu Kiểm Tra 100%</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Smart Repetition Quiz (Multiple Choice + Typing Recall -> 100%) */}
      {step === 3 && (
        <div className="rounded-3xl border-2 border-rose-200 bg-white/95 p-6 shadow-xs sm:p-8 animate-fade-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex rounded-full border border-rose-200 bg-rose-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-900">
                Bước 3 · Kiểm tra đạt 100% mới mở khóa Giai đoạn 01
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                Kiểm Tra Từ Vựng &amp; Lặp Lại Thông Minh Đạt 100%
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FFFDF9] px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              <span>{muted ? 'Đang tắt âm báo' : 'Âm báo bật'}</span>
            </button>
          </div>

          {!roundFinished && currentQ ? (
            <div className="mx-auto mt-6 max-w-2xl space-y-5">
              {/* Top Quiz Counters */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-violet-700 px-3.5 py-1 text-white">
                    Câu {qIndex + 1} / {quizQuestions.length}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-emerald-900">
                    ✓ Đã thuộc: {quizMasteredCount} / {quizQuestions.length}
                  </span>
                </div>
                <span className="rounded-full bg-rose-100 px-3.5 py-1 text-rose-900">
                  ↻ Nhóm chưa thuộc (sẽ ôn lại): {roundMissedIds.length} từ
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-600 to-violet-600 transition-all duration-300"
                  style={{ width: `${((qIndex + 1) / quizQuestions.length) * 100}%` }}
                />
              </div>

              {currentQ.mode === 'mc' ? (
                <div className="space-y-4 rounded-2xl border border-teal-200 bg-[#FFFDF9] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-700">
                        Dạng 1 (Trắc nghiệm MCQ) · Chọn nghĩa tiếng Việt đúng cho:
                      </div>
                      <div className="mt-1.5 text-2xl font-black text-indigo-950">
                        {currentQ.vocab.term}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-0.5 font-mono text-sm font-bold text-teal-900">
                          {currentQ.vocab.ipa}
                        </span>
                        <span className="rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold uppercase text-amber-900">
                          {currentQ.vocab.pos}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {(() => {
                        const ukKey = `quiz-${currentQ.vocab.id}-en-GB`;
                        const usKey = `quiz-${currentQ.vocab.id}-en-US`;
                        const isUk = activeSpeech.key === ukKey;
                        const isUs = activeSpeech.key === usKey;
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSpeak(currentQ.vocab.term, 'en-GB', ukKey)}
                              className={`inline-flex items-center gap-1 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                                isUk
                                  ? 'border-teal-700 bg-teal-700 text-white shadow-xs ring-2 ring-teal-200 animate-pulse'
                                  : 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                              }`}
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>{isUk ? 'Đang phát UK...' : 'UK'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSpeak(currentQ.vocab.term, 'en-US', usKey)}
                              className={`inline-flex items-center gap-1 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                                isUs
                                  ? 'border-violet-700 bg-violet-700 text-white shadow-xs ring-2 ring-violet-200 animate-pulse'
                                  : 'border-violet-200 bg-violet-50 text-violet-800 hover:bg-violet-100'
                              }`}
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>{isUs ? 'Đang phát US...' : 'US'}</span>
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-2">
                    {(currentQ.options || []).map((opt, idx) => {
                      const letter = ['A', 'B', 'C', 'D'][idx] || '•';
                      const isCorrectOpt = opt === currentQ.vocab.meaningVi;
                      const isPicked = selectedMc === opt;
                      let cls =
                        'border-teal-200 bg-white text-slate-900 hover:border-teal-500 hover:bg-teal-50/70';
                      if (answerFeedback !== null) {
                        if (isCorrectOpt) {
                          cls = 'border-emerald-600 bg-emerald-100 text-emerald-950';
                        } else if (isPicked) {
                          cls = 'border-rose-600 bg-rose-100 text-rose-950';
                        } else {
                          cls = 'border-slate-200 bg-white opacity-55';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={answerFeedback !== null}
                          onClick={() => handleSelectMc(opt)}
                          className={`flex items-center gap-3 rounded-2xl border-2 px-5 py-3.5 text-left text-[16px] font-bold transition cursor-pointer ${cls}`}
                        >
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-extrabold text-slate-800">
                            {letter}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmitTyping}
                  className="space-y-4 rounded-2xl border border-violet-200 bg-[#FFFDF9] p-6"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-700">
                      Dạng 2 (Gõ từ tiếng Anh) · Nhập cụm từ tương ứng với nghĩa:
                    </div>
                    <div className="mt-2 text-2xl font-extrabold text-indigo-950">
                      {currentQ.vocab.meaningVi}
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-700">
                      <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-0.5 text-xs font-extrabold uppercase text-amber-900">
                        {currentQ.vocab.pos}
                      </span>
                      <span className="rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-0.5 font-mono text-xs font-bold text-teal-900">
                        {currentQ.vocab.ipa}
                      </span>
                      <span>
                        ({currentQ.vocab.term.split(' ').length} từ)
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      disabled={answerFeedback !== null}
                      value={typedInput}
                      onChange={(e) => setTypedInput(e.target.value)}
                      placeholder="Nhập chính xác cụm từ tiếng Anh..."
                      autoFocus
                      className="flex-1 rounded-2xl border-2 border-violet-300 bg-white px-4 py-3.5 font-mono text-base font-semibold text-slate-950 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100"
                    />
                    {answerFeedback === null && (
                      <button
                        type="submit"
                        className="rounded-xl bg-violet-700 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-violet-800 cursor-pointer"
                      >
                        Kiểm tra
                      </button>
                    )}
                  </div>
                </form>
              )}

              {/* Answer feedback banner */}
              {answerFeedback !== null && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 animate-gentle-pop ${
                    answerFeedback === 'correct'
                      ? 'border-emerald-300 bg-emerald-100 text-emerald-950'
                      : 'border-rose-300 bg-rose-100 text-rose-950'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {answerFeedback === 'correct' ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                        <span>Chính xác! Đáp án: {currentQ.vocab.term}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-rose-700 shrink-0" />
                        <span>
                          Chưa đúng — Đáp án đúng là “{currentQ.vocab.term}” (đã đưa vào Nhóm Chưa Thuộc)
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-slate-900 shadow-xs hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{qIndex < quizQuestions.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả vòng'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Round Finished Summary */
            <div className="mx-auto mt-6 max-w-2xl space-y-5 animate-gentle-pop">
              {roundMissedIds.length === 0 ? (
                <div className="rounded-3xl border border-emerald-300 bg-gradient-to-br from-emerald-50 via-[#FFFDF9] to-violet-50 p-8 text-center">
                  <Trophy
                    className={`mx-auto h-12 w-12 text-amber-500 ${celebrating ? 'animate-bounce' : ''}`}
                  />
                  <h4 className="mt-3 text-2xl font-extrabold text-emerald-900">
                    Xuất sắc! Bạn đã đạt 100% chính xác
                  </h4>
                  <p className="mt-2 text-base font-medium text-slate-800">
                    Toàn bộ từ vựng &amp; collocations đã sẵn sàng cho bước dịch và tự viết.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleRestartFullQuiz}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-5 py-3 text-xs font-bold text-slate-800 hover:bg-teal-50 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Ôn lại toàn bộ</span>
                    </button>
                    <button
                      type="button"
                      onClick={onUnlockStage01}
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-800 cursor-pointer"
                    >
                      <span>Mở khóa Giai đoạn 01: Dịch Mở Bài</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-rose-300 bg-rose-50/70 p-6 sm:p-7">
                  <h4 className="text-xl font-extrabold text-rose-900">
                    Còn {roundMissedIds.length} từ trong Nhóm Chưa Thuộc
                  </h4>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    Hệ thống giữ bạn ở Giai đoạn Nền tảng 02 cho đến khi thi lại đúng 100% nhóm từ bên dưới.
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {topic.vocabList
                      .filter((v) => roundMissedIds.includes(v.id))
                      .map((v) => (
                        <div
                          key={v.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-500">
                              #{String(v.stt).padStart(2, '0')}
                            </span>
                            <strong className="text-indigo-950">{v.term}</strong>
                            <span className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-xs font-bold text-teal-900">
                              {v.ipa}
                            </span>
                          </div>
                          <span className="text-[16px] font-extrabold text-indigo-950">
                            {v.meaningVi}
                          </span>
                        </div>
                      ))}
                  </div>

                  <div className="mt-5 flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleRetryUnmastered}
                      className="inline-flex items-center gap-2 rounded-xl bg-rose-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-800 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Ôn &amp; Thi Lại Nhóm Chưa Thuộc ({roundMissedIds.length} từ)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
