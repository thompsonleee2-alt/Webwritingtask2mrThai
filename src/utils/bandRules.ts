import type { BandTierKey, IELTSTopic, LearnerProfile, WritingStageId } from '../types';

export const IELTS_CURRENT_BANDS = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5] as const;
export const IELTS_ALL_BANDS = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0] as const;

export function normalizeIeltsBand(val: number): number {
  const clamped = Math.max(4.0, Math.min(9.0, Number.isFinite(val) ? val : 6.5));
  return Math.round((clamped + 1e-9) * 2) / 2;
}

export function roundToIeltsHalfStep(delta: number): number {
  if (!Number.isFinite(delta)) return 0;
  const eps = delta >= 0 ? 1e-9 : -1e-9;
  const rounded = Math.round((delta + eps) * 2) / 2;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Quy tắc lộ trình nâng Band thực tế:
 * - Hiện tại < 6.5 (ví dụ 4.5, 5.0, 5.5, 6.0): Band mong muốn tối đa +1.5 (vd: 5.0 -> max 6.5)
 * - Hiện tại 6.5 hoặc 7.0: Band mong muốn tối đa +1.0 (vd: 6.5 -> max 7.5)
 * - Hiện tại >= 7.5: Band mong muốn tối đa +0.5 (vd: 7.5 -> max 8.0), trần 9.0
 */
export function getMaxAllowedTargetBand(currentBand: number): number {
  const current = normalizeIeltsBand(currentBand);
  if (current < 6.5) {
    return Math.min(9.0, current + 1.5);
  }
  if (current < 7.5) {
    return Math.min(9.0, current + 1.0);
  }
  return Math.min(9.0, current + 0.5);
}

export function getAllowedTargetBands(currentBand: number): number[] {
  const current = normalizeIeltsBand(currentBand);
  const maxBand = getMaxAllowedTargetBand(current);
  const minBand = Math.min(9.0, current + 0.5);
  return IELTS_ALL_BANDS.filter((b) => b >= minBand && b <= maxBand);
}

export function getBandStepRuleDescription(currentBand: number): string {
  const current = normalizeIeltsBand(currentBand);
  const maxBand = getMaxAllowedTargetBand(current);
  if (current < 6.5) {
    return `Từ Band ${current.toFixed(1)}, bạn được chọn mục tiêu cao nhất +1.5 (tối đa Band ${maxBand.toFixed(1)}). Sau khi đạt mốc này sẽ mở khóa chọn Band cao hơn.`;
  }
  if (current < 7.5) {
    return `Từ Band ${current.toFixed(1)}, bạn được chọn mục tiêu tăng tối đa +1.0 (cao nhất Band ${maxBand.toFixed(1)}) để đảm bảo độ sâu Lexical & Grammar.`;
  }
  return `Từ Band ${current.toFixed(1)} trở lên, bạn chỉ nên đặt mục tiêu tăng +0.5 mỗi chặng (tối đa Band ${maxBand.toFixed(1)}) để tinh chỉnh sắc thái học thuật.`;
}

export interface BandTierProfile {
  tierKey: BandTierKey;
  titleVi: string;
  vocabCount: 20 | 25 | 30;
  lexicalNoteVi: string;
  grammarNoteVi: string;
}

export function getBandTierProfile(targetBand: number): BandTierProfile {
  const band = normalizeIeltsBand(targetBand);
  if (band <= 5.5) {
    return {
      tierKey: '4.5-5.5',
      titleVi: 'Bậc 1 · Xây Nền Vững Chắc (Band 4.5 – 5.5)',
      vocabCount: 20,
      lexicalNoteVi:
        '20 cụm từ & collocations thiết yếu dễ nhớ, diễn đạt đúng trọng tâm không sai ngữ nghĩa cơ bản (Lexical Resource 4.5–5.5).',
      grammarNoteVi:
        'Câu đơn chuẩn xác kết hợp câu ghép & câu phức nền tảng (Because / Although / When / If).',
    };
  }
  if (band <= 6.5) {
    return {
      tierKey: '6.0-6.5',
      titleVi: 'Bậc 2 · Phát Triển Học Thuật (Band 6.0 – 6.5)',
      vocabCount: 20,
      lexicalNoteVi:
        '20 cụm từ & collocations học thuật B2–C1 rõ nghĩa, ứng dụng an toàn, tránh lặp từ (Lexical Resource 6.0–6.5).',
      grammarNoteVi:
        'Khung câu ghép & câu phức linh hoạt (Although / Because / Provided that / Relative clauses) kiểm soát lỗi chắc chắn.',
    };
  }
  if (band <= 7.5) {
    return {
      tierKey: '7.0-7.5',
      titleVi: 'Bậc 3 · Học Thuật Nâng Cao (Band 7.0 – 7.5)',
      vocabCount: 25,
      lexicalNoteVi:
        '25 collocations C1 ít phổ biến, cụm giới từ & phrasal verbs học thuật chuẩn xác theo ngữ cảnh (Lexical Resource 7.0–7.5).',
      grammarNoteVi:
        'Cấu trúc nhượng bộ có điều kiện (provided that), mệnh đề quan hệ nối tiếp kết quả (which compels...), câu bị động khách quan.',
    };
  }
  return {
    tierKey: '8.0-9.0',
    titleVi: 'Bậc 4 · Chuyên Sâu Tinh Tế (Band 8.0 – 9.0)',
    vocabCount: 30,
    lexicalNoteVi:
      '30 từ vựng & collocations C1–C2 tinh tế, danh hóa học thuật (nominalization) và diễn đạt sắc thái chuẩn tự nhiên (Lexical Resource 8.0+).',
    grammarNoteVi:
      'Cấu trúc phức tạp đa dạng: cụm phân từ rút gọn (By V-ing... thereby V-ing), đảo ngữ nhấn mạnh, câu điều kiện trộn & hedging tinh tế.',
  };
}

export function getRequiredTopicsForLevel(
  allTopics: IELTSTopic[],
  targetBand: number
): IELTSTopic[] {
  const tierKey = getBandTierProfile(targetBand).tierKey;
  const matched = allTopics.filter((t) => !t.isCustom && t.bandTier === tierKey);
  return matched.length > 0 ? matched : allTopics.filter((t) => !t.isCustom);
}

export function getTopicsVisibleForLearner(
  allTopics: IELTSTopic[],
  targetBand: number
): IELTSTopic[] {
  const required = getRequiredTopicsForLevel(allTopics, targetBand);
  const custom = allTopics.filter((t) => Boolean(t.isCustom));
  return [...required, ...custom];
}

export function getTemplateFramesForBand(
  approach: IELTSTopic['approaches'][number],
  targetBand: number
): IELTSTopic['approaches'][number]['templateFrames'] {
  const tierKey = getBandTierProfile(targetBand).tierKey;
  const bt = approach.bandTemplates;
  if (!bt) return approach.templateFrames;
  if (bt[tierKey]) return bt[tierKey]!;
  if (tierKey === '4.5-5.5') {
    return bt['6.0-6.5'] || approach.templateFrames;
  }
  if (tierKey === '6.0-6.5') {
    return bt['7.0-7.5'] || bt['4.5-5.5'] || approach.templateFrames;
  }
  if (tierKey === '7.0-7.5') {
    return bt['6.0-6.5'] || bt['8.0-9.0'] || approach.templateFrames;
  }
  return bt['7.0-7.5'] || approach.templateFrames;
}

export function getTopicForTargetBand(topic: IELTSTopic, targetBand: number): IELTSTopic {
  const profile = getBandTierProfile(targetBand);
  const slicedVocab = topic.vocabList.slice(0, profile.vocabCount).map((item, idx) => ({
    ...item,
    stt: idx + 1,
  }));

  const adaptedApproaches = topic.approaches.map((app) => ({
    ...app,
    templateFrames: getTemplateFramesForBand(app, targetBand),
  }));

  return {
    ...topic,
    vocabList: slicedVocab,
    approaches: adaptedApproaches,
  };
}

const REQUIRED_WRITING_STAGES: WritingStageId[] = ['01', '02', '03', '04', '05', '06'];

/**
 * Điều kiện qua từng bước (01 -> 06):
 * - Trình độ mục tiêu >= 6.0: yêu cầu cả 4 tiêu chí (TR, CC, LR, GRA) đạt >= 6.0.
 * - Trình độ mục tiêu < 6.0 (4.5, 5.0, 5.5): chỉ cần Overall Band đạt >= số band đã chọn.
 */
export function getMinCriterionScoreForTarget(targetBand: number): number {
  const target = normalizeIeltsBand(targetBand);
  if (target < 6.0) {
    return target;
  }
  return 6.0;
}

export function getPassRuleBadgeText(targetBand: number): string {
  const target = normalizeIeltsBand(targetBand);
  if (target < 6.0) {
    return `Qua bước: Đạt ≥ ${target.toFixed(1)} (theo Band đã chọn)`;
  }
  return 'Qua bước: TR, CC, LR, GRA ≥ 6.0';
}

export function doesScoresMeetTargetPass(
  scores: { tr: number; cc: number; lr: number; gra: number; overallBand: number },
  targetBand: number
): boolean {
  const target = normalizeIeltsBand(targetBand);
  if (target < 6.0) {
    return normalizeIeltsBand(scores.overallBand) >= target;
  }
  const minCrit = 6.0;
  return (
    scores.tr >= minCrit &&
    scores.cc >= minCrit &&
    scores.lr >= minCrit &&
    scores.gra >= minCrit &&
    normalizeIeltsBand(scores.overallBand) >= minCrit
  );
}

export interface TopicBandCheckItem {
  topicId: string;
  questionTypeVi: string;
  titleVi: string;
  examSourceVi?: string;
  achievedBand: number | null;
  passedStage06: boolean;
  allStagesCompleted: boolean;
  completedStepsCount: number;
  totalStepsCount: number;
  missingRequirementsVi: string[];
  metTargetBand: boolean;
}

export interface AllTypesMasterySummary {
  targetBand: number;
  items: TopicBandCheckItem[];
  completedCount: number;
  totalCount: number;
  allTypesMetBand: boolean;
}

export function evaluateAllTopicsBandMastery(
  learner: LearnerProfile,
  requiredTopics: IELTSTopic[]
): AllTypesMasterySummary {
  const targetBand = normalizeIeltsBand(learner.targetBand);
  const levelTopics = getRequiredTopicsForLevel(requiredTopics, targetBand);

  const items: TopicBandCheckItem[] = levelTopics.map((topic) => {
    const prog = learner.topicProgress?.[topic.id];
    const missing: string[] = [];
    let completedSteps = 0;

    const done00A = Boolean(prog?.stage00ACompleted);
    if (done00A) completedSteps += 1;
    else missing.push('Chưa hoàn thành Nền tảng 01 (PEEL)');

    const done00B = Boolean(prog?.stage00B?.quizPassed100);
    if (done00B) completedSteps += 1;
    else missing.push('Chưa đạt 100% kiểm tra từ vựng (Nền tảng 02)');

    const missingWriting: WritingStageId[] = [];
    REQUIRED_WRITING_STAGES.forEach((st) => {
      if (prog?.evaluations?.[st]?.passed) {
        completedSteps += 1;
      } else {
        missingWriting.push(st);
      }
    });

    if (missingWriting.length > 0) {
      missing.push(`Chưa đạt các bước: ${missingWriting.join(', ')}`);
    }

    const eval06 = prog?.evaluations?.['06'];
    const achievedBand = eval06 ? normalizeIeltsBand(eval06.scores.overallBand) : null;
    const passedStage06 = Boolean(eval06?.passed);
    const bandOk = Boolean(achievedBand !== null && achievedBand >= targetBand);

    if (passedStage06 && achievedBand !== null && !bandOk) {
      missing.push(`Bài tự viết 06 đạt ${achievedBand.toFixed(1)}, cần tối thiểu ${targetBand.toFixed(1)}`);
    }

    const allStagesCompleted = done00A && done00B && missingWriting.length === 0;
    const metTargetBand = Boolean(allStagesCompleted && passedStage06 && bandOk);

    return {
      topicId: topic.id,
      questionTypeVi: topic.questionTypeVi,
      titleVi: topic.titleVi,
      examSourceVi: topic.examSourceVi,
      achievedBand,
      passedStage06,
      allStagesCompleted,
      completedStepsCount: completedSteps,
      totalStepsCount: 8,
      missingRequirementsVi: missing,
      metTargetBand,
    };
  });

  const completedCount = items.filter((item) => item.metTargetBand).length;
  return {
    targetBand,
    items,
    completedCount,
    totalCount: items.length,
    allTypesMetBand: items.length > 0 && completedCount === items.length,
  };
}
