import type { IELTSTopic, TopicApproach, VocabItem } from '../types';
import { normalizeIeltsBand } from './bandRules';

export interface SentenceBreakdownRow {
  id: string;
  roleTitle: string;
  vietnameseSentence: string;
  starterStructureEn: string;
  collocations: VocabItem[];
}

export interface Stage06StarterItem {
  stageTag: string;
  roleVi: string;
  structureEn: string;
}

export interface IntroIdeaFlowStep {
  stepNumber: string;
  title: string;
  targetSentenceLabel: string;
  openQuestionVi: string;
  ideaCueVi: string;
}

export function buildIntroIdeaFlow(
  topic: IELTSTopic,
  approach: TopicApproach
): IntroIdeaFlowStep[] {
  return buildStageIdeaFlow('01', topic, approach);
}

function ensureTerminalPunctuation(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  if (/[.!?]$/.test(trimmed)) return trimmed;
  return `${trimmed}.`;
}

function capitalizeFirst(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function cleanOutlinePrefix(text: string): string {
  const stripped = text
    .trim()
    .replace(
      /^(Đoạn\s+\d+|Lý do\s+\d+|Quan điểm\s+\d+(?:\s*&\s*Ý kiến cá nhân)?|Phân tích quan điểm\s+\d+(?:\s*&\s*Quan điểm cá nhân)?)\s*(?:\([^)]*\))?\s*:\s*/i,
      ''
    )
    .trim();
  return ensureTerminalPunctuation(capitalizeFirst(stripped));
}

function cleanChainPrefix(text: string): string {
  const stripped = text.trim().replace(/^\([ABC]\)\s*/i, '').trim();
  return ensureTerminalPunctuation(capitalizeFirst(stripped));
}

function splitVietnameseSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function buildStageVietnameseSentences(
  stageId: '01' | '02' | '03' | '04',
  approach: TopicApproach
): { id: string; text: string }[] {
  if (stageId === '01') {
    const sents = splitVietnameseSentences(approach.translationScaffolds['01'] || '');
    const hookText = ensureTerminalPunctuation(sents[0] || approach.introVi);
    const thesisText = ensureTerminalPunctuation(
      sents.slice(1).join(' ') || approach.stanceVi
    );
    return [
      { id: '01-s1', text: hookText },
      ...(thesisText ? [{ id: '01-s2', text: thesisText }] : []),
    ];
  }

  if (stageId === '02' || stageId === '03') {
    const body = stageId === '02' ? approach.body1 : approach.body2;
    const prefix = stageId;
    const explainJoined = [
      cleanChainPrefix(body.explainChain.causeA),
      cleanChainPrefix(body.explainChain.mechanismB),
      cleanChainPrefix(body.explainChain.outcomeC),
    ]
      .filter(Boolean)
      .join(' ');

    return [
      { id: `${prefix}-p`, text: cleanOutlinePrefix(body.pointVi) },
      { id: `${prefix}-e1`, text: explainJoined },
      { id: `${prefix}-e2`, text: ensureTerminalPunctuation(body.exampleVi) },
      { id: `${prefix}-l`, text: ensureTerminalPunctuation(body.linkVi) },
    ];
  }

  const sents = splitVietnameseSentences(approach.translationScaffolds['04'] || '');
  const restateText = ensureTerminalPunctuation(sents[0] || approach.conclusionVi);
  const finalThoughtText = ensureTerminalPunctuation(sents.slice(1).join(' '));
  return [
    { id: '04-s1', text: restateText },
    ...(finalThoughtText ? [{ id: '04-s2', text: finalThoughtText }] : []),
  ];
}

export function buildConsistentStageVietnameseText(
  stageId: '01' | '02' | '03' | '04',
  approach: TopicApproach
): string {
  return buildStageVietnameseSentences(stageId, approach)
    .map((item) => item.text)
    .filter(Boolean)
    .join(' ');
}

export function buildStageIdeaFlow(
  stageId: '01' | '02' | '03' | '04',
  topic: IELTSTopic,
  approach: TopicApproach
): IntroIdeaFlowStep[] {
  const kwText = topic.keywords.slice(0, 3).join(', ');

  if (stageId === '01') {
    const introSents = buildStageVietnameseSentences('01', approach);
    const hookText = introSents[0]?.text || ensureTerminalPunctuation(approach.introVi);
    const thesisText = introSents[1]?.text || ensureTerminalPunctuation(approach.stanceVi);
    const isCauseSol = topic.essayTypeKey === 'cause_solution';

    return [
      {
        stepNumber: '01',
        title: 'Bối cảnh & Paraphrase đề bài',
        targetSentenceLabel: 'Ra ý Câu 01 (Hook)',
        openQuestionVi: `Xu hướng chính nào đang diễn ra trong chủ đề “${topic.titleVi}”? Em sẽ diễn đạt lại các từ khóa (${kwText}) bằng cụm danh từ học thuật nào thay vì chép lại đề?`,
        ideaCueVi: `Gợi ý Câu 01: ${hookText}`,
      },
      {
        stepNumber: '02',
        title: isCauseSol
          ? 'Định hướng Nguyên nhân & Giải pháp'
          : 'Định hướng 2 nhánh lập luận',
        targetSentenceLabel: 'Nền tảng cho Câu 02',
        openQuestionVi: isCauseSol
          ? 'Hai nhánh trọng tâm nào (Nguyên nhân cốt lõi ở Thân bài 01 và Giải pháp tương ứng ở Thân bài 02) sẽ được mở đường ngay ở Mở bài?'
          : 'Hai luận điểm chính ở Thân bài 01 & 02 (hoặc vế nhượng bộ và vế bảo vệ quan điểm) là gì trước khi chốt lập trường?',
        ideaCueVi: `Thân bài 01: ${cleanOutlinePrefix(approach.body1.pointVi)} · Thân bài 02: ${cleanOutlinePrefix(approach.body2.pointVi)}`,
      },
      {
        stepNumber: '03',
        title: 'Chốt Lập trường (Thesis Statement)',
        targetSentenceLabel: 'Ra ý Câu 02 (Thesis)',
        openQuestionVi: `Với dạng bài ${topic.questionTypeVi}, em khẳng định lập trường hay hướng giải quyết toàn bài thế nào để khớp 100% với hai đoạn Thân bài?`,
        ideaCueVi: `Gợi ý Câu 02: ${thesisText}`,
      },
    ];
  }

  if (stageId === '02' || stageId === '03') {
    const body = stageId === '02' ? approach.body1 : approach.body2;
    const bodyLabel = stageId === '02' ? 'Thân bài 01' : 'Thân bài 02';
    return [
      {
        stepNumber: '01',
        title: '(P) Point — Câu chủ đề (Tiền đề)',
        targetSentenceLabel: `Mở đoạn ${bodyLabel}`,
        openQuestionVi: `Luận điểm trọng tâm của ${bodyLabel} là gì để bảo vệ lập trường đã nêu ở Mở bài?`,
        ideaCueVi: `Ý chính (P): ${cleanOutlinePrefix(body.pointVi)}`,
      },
      {
        stepNumber: '02',
        title: '(E) Explain — Cơ chế nhân–quả (A → B → C)',
        targetSentenceLabel: 'Chuỗi lập luận A → B → C',
        openQuestionVi:
          'Từ nguyên nhân gốc (A), cơ chế vận hành trung gian (B) nào dẫn tới hệ quả tất yếu (C) thay vì nhảy cóc lập luận?',
        ideaCueVi: `${body.explainChain.causeA} → ${body.explainChain.mechanismB} → ${body.explainChain.outcomeC}`,
      },
      {
        stepNumber: '03',
        title: '(E) Example — Bằng chứng thực tế',
        targetSentenceLabel: 'Ví dụ minh họa',
        openQuestionVi:
          'Ví dụ cụ thể nào (quốc gia, chính sách, ngành nghề thực tế) chứng minh rõ nhất cơ chế A → B → C vừa phân tích?',
        ideaCueVi: ensureTerminalPunctuation(body.exampleVi),
      },
      {
        stepNumber: '04',
        title: '(L) Link — Chốt đoạn & Liên kết',
        targetSentenceLabel: `Chốt đoạn ${bodyLabel}`,
        openQuestionVi:
          'Câu chốt đoạn tổng kết tác động và gắn kết trực tiếp lại với luận điểm mở đoạn như thế nào?',
        ideaCueVi: ensureTerminalPunctuation(body.linkVi),
      },
    ];
  }

  // Stage 04: Conclusion
  const conclSents = buildStageVietnameseSentences('04', approach);
  const restateText = conclSents[0]?.text || ensureTerminalPunctuation(approach.conclusionVi);
  const finalThoughtText = conclSents[1]?.text || '';

  return [
    {
      stepNumber: '01',
      title: 'Tóm lược trọng tâm 2 đoạn Thân bài',
      targetSentenceLabel: 'Nền tảng Kết luận',
      openQuestionVi:
        'Hai ý cốt lõi ở Thân bài 01 và Thân bài 02 cần tóm tắt gọn lại bằng từ vựng mới (paraphrase) là gì?',
      ideaCueVi: `Thân bài 01: ${cleanOutlinePrefix(approach.body1.pointVi)} · Thân bài 02: ${cleanOutlinePrefix(approach.body2.pointVi)}`,
    },
    {
      stepNumber: '02',
      title: 'Tái khẳng định lập trường (Restate Thesis)',
      targetSentenceLabel: 'Ra ý Câu 01 (Restate)',
      openQuestionVi:
        'Khẳng định lại quan điểm tổng thể thế nào cho đồng nhất với Mở bài mà không lặp nguyên văn từ vựng cũ?',
      ideaCueVi: `Gợi ý Câu 01: ${restateText}`,
    },
    {
      stepNumber: '03',
      title: 'Khuyến nghị & Tầm nhìn tương lai',
      targetSentenceLabel: 'Ra ý Câu 02 (Final Thought)',
      openQuestionVi:
        'Chính phủ, doanh nghiệp hoặc cộng đồng cần hành động gì để tối ưu hóa kết quả dài hạn (không thêm luận điểm mới)?',
      ideaCueVi: finalThoughtText
        ? `Gợi ý Câu 02: ${finalThoughtText}`
        : 'Chốt tầm nhìn dài hạn gắn liền trực tiếp với lập trường ở Câu 01 (không thêm luận điểm mới).',
    },
  ];
}

function pickVocabSlice(vocabList: VocabItem[], startIdx: number, count: number): VocabItem[] {
  if (vocabList.length === 0) return [];
  const picked: VocabItem[] = [];
  for (let i = 0; i < count; i++) {
    picked.push(vocabList[(startIdx + i) % vocabList.length]);
  }
  return picked;
}

interface StarterStructureSet {
  intro1: string;
  intro2: string;
  body1P: string;
  body1Explain: string;
  body1Ex: string;
  body1L: string;
  body2P: string;
  body2Explain: string;
  body2Ex: string;
  body2L: string;
  concl1: string;
  concl2: string;
}

const BAND_SPECIFIC_STARTERS: Record<string, StarterStructureSet> = {
  '4.5': {
    intro1: 'Nowadays, [Chủ đề chính] is very common in [Bối cảnh].',
    intro2: 'In my opinion, [Lập trường của bạn] because [Lý do chính].',
    body1P: 'First, [Luận điểm thân bài 1] is a problem for [Đối tượng].',
    body1Explain: 'When [Nguyên nhân A], [Chủ thể] will [Cơ chế B]. So, it causes [Hệ quả C].',
    body1Ex: 'For example, [Ví dụ thực tế ngắn gọn].',
    body1L: 'Therefore, [Chốt lại tác động ngắn].',
    body2P: 'Second, [Chủ đề] also brings good things to [Đối tượng].',
    body2Explain: 'If [Nguyên nhân A], [Chủ thể] can [Cơ chế B]. This helps [Hệ quả C].',
    body2Ex: 'For example, [Ví dụ thực tế đơn giản].',
    body2L: 'So, [Chốt lại lợi ích chính].',
    concl1: 'In conclusion, I think that [Khẳng định lại quan điểm].',
    concl2: 'People should [Khuyến nghị hành động đơn giản].',
  },
  '5.0': {
    intro1: 'Nowadays, [Chủ đề chính] is becoming very popular in [Bối cảnh].',
    intro2: 'Although [Ý kiến trái chiều], I think that [Lập trường của bạn] because [Lý do chính].',
    body1P: 'First, [Luận điểm thân bài 1] can cause difficulties for [Đối tượng].',
    body1Explain: 'Because [Nguyên nhân A], [Chủ thể] often [Cơ chế B], and this leads to [Hệ quả C].',
    body1Ex: 'For example, in [Bối cảnh thực tế], [Bằng chứng cụ thể].',
    body1L: 'Therefore, [Chốt lại tác động ngắn gọn].',
    body2P: 'Second, [Chủ đề] also gives clear benefits to [Xã hội / Người dân].',
    body2Explain: 'When [Nguyên nhân A], [Chủ thể] can [Cơ chế B], so [Đối tượng] can get [Hệ quả C].',
    body2Ex: 'For example, [Ví dụ thực tế đơn giản].',
    body2L: 'As a result, [Chốt lại lợi ích chính].',
    concl1: 'In conclusion, although [Nhượng bộ ngắn], I still think that [Khẳng định lại quan điểm].',
    concl2: 'Governments and families should [Khuyến nghị hành động đơn giản] to improve this situation.',
  },
  '5.5': {
    intro1: 'In recent years, [Chủ đề chính] has become an important issue in [Bối cảnh].',
    intro2: 'While some people support [Ý kiến trái chiều], I believe that [Lập trường của bạn] because [Lý do chính].',
    body1P: 'On the one hand, [Luận điểm thân bài 1] creates noticeable problems for [Đối tượng].',
    body1Explain: 'Because [Nguyên nhân A], [Chủ thể] tend to [Cơ chế B], which leads to [Hệ quả C].',
    body1Ex: 'For instance, in [Bối cảnh thực tế], [Bằng chứng cụ thể].',
    body1L: 'As a result, [Chốt lại tác động nếu không giải quyết].',
    body2P: 'On the other hand, [Chủ đề] brings valuable benefits to [Xã hội / Người dân].',
    body2Explain: 'When [Nguyên nhân A], [Chủ thể] are able to [Cơ chế B], helping [Đối tượng] achieve [Hệ quả C].',
    body2Ex: 'A clear example is [Ví dụ thực tế minh họa].',
    body2L: 'Therefore, [Chốt lại lý do quan điểm này hợp lý hơn].',
    concl1: 'In conclusion, although [Nhượng bộ ngắn], I believe that [Khẳng định lại quan điểm].',
    concl2: 'Authorities should [Khuyến nghị hành động cụ thể] to achieve better results.',
  },
  '6.0': {
    intro1: 'Nowadays, [Chủ đề chính] has become increasingly common in [Bối cảnh].',
    intro2: 'Although [Ý kiến trái chiều], I believe that [Lập trường của bạn] if [Điều kiện / Lý do].',
    body1P: 'On the one hand, [Luận điểm thân bài 1] can create significant challenges for [Đối tượng].',
    body1Explain: 'Because [Nguyên nhân A], [Chủ thể] often [Cơ chế B], which leads to [Hệ quả C].',
    body1Ex: 'For example, in [Bối cảnh thực tế], [Bằng chứng cụ thể].',
    body1L: 'As a result, [Chốt lại tác động nếu thiếu giải pháp].',
    body2P: 'On the other hand, [Chủ đề] brings substantial long-term benefits to [Xã hội / Kinh tế].',
    body2Explain: 'When [Nguyên nhân A], [Chủ thể] can [Cơ chế B], helping [Đối tượng] achieve [Hệ quả C].',
    body2Ex: 'A good example is [Ví dụ thực tế minh họa].',
    body2L: 'Therefore, the advantages outweigh the drawbacks when [Điều kiện hỗ trợ].',
    concl1: 'In conclusion, although [Nhượng bộ ngắn hạn], I maintain that [Khẳng định lại quan điểm].',
    concl2: 'Governments and organizations should [Khuyến nghị hành động tương lai] to ensure better outcomes.',
  },
  '6.5': {
    intro1: 'In recent years, the growing prevalence of [Chủ đề chính] has noticeably shaped [Bối cảnh].',
    intro2: 'While [Ý kiến trái chiều] raises valid points, I contend that [Lập trường của bạn] provided that [Điều kiện].',
    body1P: 'On the one hand, [Luận điểm thân bài 1] imposes considerable pressure on [Đối tượng].',
    body1Explain: 'This happens because [Nguyên nhân A], prompting [Chủ thể] to [Cơ chế B] and ultimately causing [Hệ quả C].',
    body1Ex: 'For instance, in [Bối cảnh thực tế], [Bằng chứng cụ thể].',
    body1L: 'Consequently, without timely intervention, [Hệ quả C] may intensify.',
    body2P: 'On the other hand, [Chủ đề] delivers meaningful long-term gains for [Xã hội / Kinh tế].',
    body2Explain: 'By [Nguyên nhân A], [Chủ thể] can [Cơ chế B], thereby enabling [Đối tượng] to achieve [Hệ quả C].',
    body2Ex: 'A notable illustration is [Ví dụ thực tế minh họa].',
    body2L: 'Hence, the long-term rewards clearly outweigh temporary drawbacks when [Điều kiện hỗ trợ].',
    concl1: 'In conclusion, despite [Nhượng bộ ngắn hạn], I remain convinced that [Khẳng định lại quan điểm].',
    concl2: 'Policymakers should prioritize [Khuyến nghị hành động] to secure sustainable progress.',
  },
  '7.0': {
    intro1: 'In recent years, the rapid expansion of [Chủ đề chính] has reshaped [Bối cảnh].',
    intro2: 'Although critics highlight concerns over [Rủi ro / Phản biện], I argue that [Lập trường] provided that [Điều kiện].',
    body1P: 'Admittedly, [Luận điểm thân bài 1] can trigger noticeable friction for [Đối tượng].',
    body1Explain: 'This occurs because [Nguyên nhân A], which compels [Chủ thể] to [Cơ chế B], ultimately resulting in [Hệ quả C].',
    body1Ex: 'For instance, in [Ngành / Quốc gia], [Dẫn chứng thực tế cụ thể].',
    body1L: 'Consequently, failing to address [Vấn đề B] risks deepening [Hệ quả C].',
    body2P: 'Nevertheless, the long-term advantages of [Chủ đề] clearly outweigh these transitional hurdles.',
    body2Explain: 'By [Nguyên nhân A], [Chủ thể] are able to [Cơ chế B], thereby enabling [Đối tượng] to [Hệ quả C].',
    body2Ex: 'A compelling example of this is [Ví dụ chính sách / mô hình thực tế].',
    body2L: 'Hence, targeted intervention transforms [Thách thức] into sustainable growth.',
    concl1: 'In conclusion, while [Nhượng bộ], its capacity to [Lợi ích cốt lõi] makes this a largely constructive development.',
    concl2: 'Looking ahead, coordinated [Giải pháp chính sách] will be essential to protect long-term fairness.',
  },
  '7.5': {
    intro1: 'In recent decades, the rapid proliferation of [Chủ đề chính] has fundamentally reshaped [Bối cảnh].',
    intro2: 'While some raise legitimate concerns regarding [Rủi ro / Phản biện], I contend that [Lập trường] provided that [Điều kiện].',
    body1P: 'Admittedly, the unchecked spread of [Chủ đề] can precipitate tangible friction for [Đối tượng].',
    body1Explain: 'Given that [Nguyên nhân A], [Chủ thể] are compelled to [Cơ chế B], ultimately culminating in [Hệ quả C].',
    body1Ex: 'For instance, in [Ngành / Quốc gia], [Dẫn chứng thực tế cụ thể].',
    body1L: 'Consequently, neglecting [Vấn đề B] threatens to entrench [Hệ quả C].',
    body2P: 'Nevertheless, the long-term dividends of [Chủ đề] decisively outweigh these transitional costs.',
    body2Explain: 'By leveraging [Nguyên nhân A], [Chủ thể] can [Cơ chế B], thereby empowering [Đối tượng] to achieve [Hệ quả C].',
    body2Ex: 'A compelling illustration of this is [Ví dụ chính sách / mô hình thực tế].',
    body2L: 'Hence, strategic governance converts [Thách thức] into shared long-term progress.',
    concl1: 'In conclusion, although [Nhượng bộ], its potential to [Lợi ích cốt lõi] renders this a predominantly positive trajectory.',
    concl2: 'Moving forward, proactive [Giải pháp chính sách] remains indispensable to safeguarding equitable outcomes.',
  },
  '8.0+': {
    intro1: 'In recent decades, the relentless proliferation of [Chủ đề chính] has fundamentally restructured [Bối cảnh toàn cầu].',
    intro2: 'Notwithstanding critics’ warnings over [Phản biện], I maintain that [Lập trường] provided that [Điều kiện tiên quyết].',
    body1P: 'Admittedly, unbridled [Yếu tố A] can precipitate acute socio-economic friction across [Lĩnh vực].',
    body1Explain: 'Given that [Nguyên nhân A], [Chủ thể] routinely [Cơ chế B], thereby culminating in [Hệ quả C].',
    body1Ex: 'A case in point is [Ví dụ điển hình], where [Chi tiết minh họa].',
    body1L: 'Left unaddressed, this structural dynamic threatens to entrench [Hệ quả C].',
    body2P: 'Nevertheless, the structural dividends of [Chủ đề] far eclipse these transitional dislocations.',
    body2Explain: 'By harnessing [Nguyên nhân A], [Chủ thể] can [Cơ chế B], thus empowering [Đối tượng] to pivot toward [Hệ quả C].',
    body2Ex: 'Illustrative of this is [Ví dụ thực chứng], which demonstrates [Kết quả].',
    body2L: 'Ultimately, coherent governance ensures that [Chủ đề] augments rather than undermines shared prosperity.',
    concl1: 'In conclusion, notwithstanding short-term [Rủi ro], [Chủ đề] represents a constructive evolution for modern society.',
    concl2: 'Moving forward, sustained collaboration among policymakers and institutions remains pivotal to catalyzing equitable outcomes.',
  },
};

function getStarterSetForBand(targetBand: number): StarterStructureSet {
  const b = normalizeIeltsBand(targetBand);
  if (b <= 4.5) return BAND_SPECIFIC_STARTERS['4.5'];
  if (b === 5.0) return BAND_SPECIFIC_STARTERS['5.0'];
  if (b === 5.5) return BAND_SPECIFIC_STARTERS['5.5'];
  if (b === 6.0) return BAND_SPECIFIC_STARTERS['6.0'];
  if (b === 6.5) return BAND_SPECIFIC_STARTERS['6.5'];
  if (b === 7.0) return BAND_SPECIFIC_STARTERS['7.0'];
  if (b === 7.5) return BAND_SPECIFIC_STARTERS['7.5'];
  return BAND_SPECIFIC_STARTERS['8.0+'];
}

export function buildSentenceBreakdowns(
  stageId: '01' | '02' | '03' | '04',
  approach: TopicApproach,
  vocabList: VocabItem[],
  targetBand: number
): SentenceBreakdownRow[] {
  const starters = getStarterSetForBand(targetBand);
  const canonicalSents = buildStageVietnameseSentences(stageId, approach);

  if (stageId === '01') {
    const rows: SentenceBreakdownRow[] = [
      {
        id: '01-s1',
        roleTitle: 'Câu 01 · Hook & Paraphrase đề bài',
        vietnameseSentence: canonicalSents[0]?.text || '',
        starterStructureEn: starters.intro1,
        collocations: pickVocabSlice(vocabList, 0, 3),
      },
    ];
    if (canonicalSents[1]) {
      rows.push({
        id: '01-s2',
        roleTitle: 'Câu 02 · Thesis Statement (Khẳng định lập trường)',
        vietnameseSentence: canonicalSents[1].text,
        starterStructureEn: starters.intro2,
        collocations: pickVocabSlice(vocabList, 3, 3),
      });
    }
    return rows;
  }

  if (stageId === '02') {
    return [
      {
        id: '02-p',
        roleTitle: '(P) Point — Câu chủ đề',
        vietnameseSentence: canonicalSents[0]?.text || '',
        starterStructureEn: starters.body1P,
        collocations: pickVocabSlice(vocabList, 4, 3),
      },
      {
        id: '02-e1',
        roleTitle: '(E) Explain — Cơ chế nhân–quả (A → B → C)',
        vietnameseSentence: canonicalSents[1]?.text || '',
        starterStructureEn: starters.body1Explain,
        collocations: pickVocabSlice(vocabList, 7, 3),
      },
      {
        id: '02-e2',
        roleTitle: '(E) Example — Bằng chứng thực tế',
        vietnameseSentence: canonicalSents[2]?.text || '',
        starterStructureEn: starters.body1Ex,
        collocations: pickVocabSlice(vocabList, 10, 3),
      },
      {
        id: '02-l',
        roleTitle: '(L) Link — Chốt ý liên kết luận điểm',
        vietnameseSentence: canonicalSents[3]?.text || '',
        starterStructureEn: starters.body1L,
        collocations: pickVocabSlice(vocabList, 13, 3),
      },
    ];
  }

  if (stageId === '03') {
    return [
      {
        id: '03-p',
        roleTitle: '(P) Point — Câu chủ đề',
        vietnameseSentence: canonicalSents[0]?.text || '',
        starterStructureEn: starters.body2P,
        collocations: pickVocabSlice(vocabList, 15, 3),
      },
      {
        id: '03-e1',
        roleTitle: '(E) Explain — Cơ chế nhân–quả (A → B → C)',
        vietnameseSentence: canonicalSents[1]?.text || '',
        starterStructureEn: starters.body2Explain,
        collocations: pickVocabSlice(vocabList, 18, 3),
      },
      {
        id: '03-e2',
        roleTitle: '(E) Example — Bằng chứng thực tế',
        vietnameseSentence: canonicalSents[2]?.text || '',
        starterStructureEn: starters.body2Ex,
        collocations: pickVocabSlice(vocabList, 20, 3),
      },
      {
        id: '03-l',
        roleTitle: '(L) Link — Chốt ý liên kết luận điểm',
        vietnameseSentence: canonicalSents[3]?.text || '',
        starterStructureEn: starters.body2L,
        collocations: pickVocabSlice(vocabList, 23, 3),
      },
    ];
  }

  // Stage 04 Conclusion
  const rows: SentenceBreakdownRow[] = [
    {
      id: '04-s1',
      roleTitle: 'Câu 01 · Tái khẳng định lập trường (Restate Thesis)',
      vietnameseSentence: canonicalSents[0]?.text || '',
      starterStructureEn: starters.concl1,
      collocations: pickVocabSlice(vocabList, 1, 3),
    },
  ];
  if (canonicalSents[1]) {
    rows.push({
      id: '04-s2',
      roleTitle: 'Câu 02 · Khuyến nghị tương lai / Góc nhìn mở rộng (Final Thought)',
      vietnameseSentence: canonicalSents[1].text,
      starterStructureEn: starters.concl2,
      collocations: pickVocabSlice(vocabList, Math.max(0, vocabList.length - 3), 3),
    });
  }
  return rows;
}

export function buildStage06StarterReference(targetBand: number): Stage06StarterItem[] {
  const s = getStarterSetForBand(targetBand);
  return [
    { stageTag: '01. Mở bài', roleVi: 'Hook & Paraphrase', structureEn: s.intro1 },
    { stageTag: '01. Mở bài', roleVi: 'Thesis Statement', structureEn: s.intro2 },
    { stageTag: '02. Thân bài 01', roleVi: '(P) Tiền đề A', structureEn: s.body1P },
    { stageTag: '02. Thân bài 01', roleVi: '(E) Cơ chế A → B → C', structureEn: s.body1Explain },
    { stageTag: '02. Thân bài 01', roleVi: '(E) Bằng chứng & (L) Link', structureEn: `${s.body1Ex} ${s.body1L}` },
    { stageTag: '03. Thân bài 02', roleVi: '(P) Tiền đề A', structureEn: s.body2P },
    { stageTag: '03. Thân bài 02', roleVi: '(E) Cơ chế A → B → C', structureEn: s.body2Explain },
    { stageTag: '03. Thân bài 02', roleVi: '(E) Bằng chứng & (L) Link', structureEn: `${s.body2Ex} ${s.body2L}` },
    { stageTag: '04. Kết luận', roleVi: 'Restate Thesis', structureEn: s.concl1 },
    { stageTag: '04. Kết luận', roleVi: 'Final Thought', structureEn: s.concl2 },
  ];
}
