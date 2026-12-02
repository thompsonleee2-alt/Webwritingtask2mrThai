import type { BandTierKey, IELTSTopic } from '../types';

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
  if (band <= 6.5) {
    return {
      tierKey: '6.0-6.5',
      titleVi: 'Cấp độ Nền tảng Vững chắc (Band 6.0 – 6.5)',
      vocabCount: 20,
      lexicalNoteVi:
        '20 cụm từ & collocations học thuật rõ nghĩa, ứng dụng an toàn, tránh lặp từ cơ bản (Lexical Resource 6.0–6.5).',
      grammarNoteVi:
        'Khung câu ghép & câu phức cơ bản (Although / Because / If / Relative clauses) dễ kiểm soát lỗi.',
    };
  }
  if (band <= 7.5) {
    return {
      tierKey: '7.0-7.5',
      titleVi: 'Cấp độ Học thuật Nâng cao (Band 7.0 – 7.5)',
      vocabCount: 25,
      lexicalNoteVi:
        '25 collocations C1 ít phổ biến, cụm giới từ & phrasal verbs học thuật chuẩn xác theo ngữ cảnh (Lexical Resource 7.0–7.5).',
      grammarNoteVi:
        'Cấu trúc nhượng bộ có điều kiện (provided that), mệnh đề quan hệ nối tiếp kết quả (which compels...), câu bị động khách quan.',
    };
  }
  return {
    tierKey: '8.0-9.0',
    titleVi: 'Cấp độ Chuyên sâu Tinh tế (Band 8.0 – 9.0)',
    vocabCount: 30,
    lexicalNoteVi:
      '30 từ vựng & collocations C1–C2 tinh tế, danh hóa học thuật (nominalization) và diễn đạt sắc thái chuẩn tự nhiên (Lexical Resource 8.0+).',
    grammarNoteVi:
      'Cấu trúc phức tạp đa dạng: cụm phân từ rút gọn (By V-ing... thereby V-ing), đảo ngữ nhấn mạnh, câu điều kiện trộn & hedging tinh tế.',
  };
}

export function getTopicForTargetBand(topic: IELTSTopic, targetBand: number): IELTSTopic {
  const profile = getBandTierProfile(targetBand);
  const slicedVocab = topic.vocabList.slice(0, profile.vocabCount).map((item, idx) => ({
    ...item,
    stt: idx + 1,
  }));

  const adaptedApproaches = topic.approaches.map((app) => {
    const tierFrames = app.bandTemplates?.[profile.tierKey];
    return {
      ...app,
      templateFrames: tierFrames || app.templateFrames,
    };
  });

  return {
    ...topic,
    vocabList: slicedVocab,
    approaches: adaptedApproaches,
  };
}
