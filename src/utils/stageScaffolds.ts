import type { BandTierKey, IELTSTopic, TopicApproach, VocabItem } from '../types';
import { getBandTierProfile } from './bandRules';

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

export function buildStageIdeaFlow(
  stageId: '01' | '02' | '03' | '04',
  topic: IELTSTopic,
  approach: TopicApproach
): IntroIdeaFlowStep[] {
  const kwText = topic.keywords.slice(0, 3).join(', ');

  if (stageId === '01') {
    return [
      {
        stepNumber: '01',
        title: 'Bối cảnh & Paraphrase đề bài',
        targetSentenceLabel: 'Ra ý Câu 01 (Hook)',
        openQuestionVi: `Xu hướng chính nào đang diễn ra trong chủ đề “${topic.titleVi}”? Em sẽ diễn đạt lại các từ khóa (${kwText}) bằng cụm danh từ học thuật nào thay vì chép lại đề?`,
        ideaCueVi: `Hướng mở ý: ${approach.introVi}`,
      },
      {
        stepNumber: '02',
        title: 'Góc nhìn đối lập / Nhượng bộ',
        targetSentenceLabel: 'Vế nhượng bộ Câu 02',
        openQuestionVi:
          'Người phản biện hoặc mặt hạn chế ngắn hạn cần thừa nhận trước khi khẳng định lập trường là gì?',
        ideaCueVi: `Điểm cân bằng: ${approach.body1.pointVi}`,
      },
      {
        stepNumber: '03',
        title: 'Chốt Lập trường (Thesis Statement)',
        targetSentenceLabel: 'Vế chính Câu 02 (Thesis)',
        openQuestionVi: `Với dạng bài ${topic.questionTypeVi}, em nghiêng về quan điểm nào và cần nêu điều kiện/yếu tố quyết định gì để thuyết phục giám khảo?`,
        ideaCueVi: `Lập trường cốt lõi: ${approach.stanceVi}`,
      },
    ];
  }

  if (stageId === '02' || stageId === '03') {
    const body = stageId === '02' ? approach.body1 : approach.body2;
    const bodyLabel = stageId === '02' ? 'Thân bài 01' : 'Thân bài 02';
    return [
      {
        stepNumber: '01',
        title: '(P) Point — Câu chủ đề (Tiền đề A)',
        targetSentenceLabel: `Mở đoạn ${bodyLabel}`,
        openQuestionVi: `Luận điểm trọng tâm của ${bodyLabel} là gì để bảo vệ lập trường đã nêu ở Mở bài?`,
        ideaCueVi: `Ý chính (P): ${body.pointVi}`,
      },
      {
        stepNumber: '02',
        title: '(E) Explain — Cơ chế nhân–quả (A → B)',
        targetSentenceLabel: 'Mắt xích giải thích',
        openQuestionVi:
          'Từ nguyên nhân gốc (A), cơ chế vận hành trung gian nào (B) khiến sự việc xảy ra thay vì nhảy thẳng sang kết quả?',
        ideaCueVi: `${body.explainChain.causeA} → ${body.explainChain.mechanismB}`,
      },
      {
        stepNumber: '03',
        title: '(E) Example — Bằng chứng thực tế',
        targetSentenceLabel: 'Ví dụ minh họa',
        openQuestionVi:
          'Ví dụ cụ thể nào (quốc gia, chính sách, ngành nghề thực tế) chứng minh rõ nhất cơ chế A → B vừa phân tích?',
        ideaCueVi: body.exampleVi,
      },
      {
        stepNumber: '04',
        title: '(L) Link — Hệ quả tất yếu (B → C)',
        targetSentenceLabel: `Chốt đoạn ${bodyLabel}`,
        openQuestionVi:
          'Hệ quả cuối cùng (C) tác động tới xã hội/nền kinh tế là gì và câu chốt đoạn liên kết lại luận điểm chính ra sao?',
        ideaCueVi: `${body.explainChain.outcomeC} · ${body.linkVi}`,
      },
    ];
  }

  // Stage 04: Conclusion
  return [
    {
      stepNumber: '01',
      title: 'Nhượng bộ ngắn gọn',
      targetSentenceLabel: 'Vế mở Câu 01 (Although/While)',
      openQuestionVi:
        'Mặt trái hoặc thách thức ngắn hạn nào đã phân tích ở Thân bài cần nhắc lại ngắn gọn bằng từ vựng mới (paraphrase)?',
      ideaCueVi: `Điểm nhượng bộ: ${approach.body1.pointVi}`,
    },
    {
      stepNumber: '02',
      title: 'Tái khẳng định lập trường',
      targetSentenceLabel: 'Vế chính Câu 01 (Restate Thesis)',
      openQuestionVi:
        'Khẳng định lại quan điểm tổng thể thế nào cho đồng nhất với Mở bài mà không lặp nguyên văn từ vựng cũ?',
      ideaCueVi: `Chốt lại: ${approach.conclusionVi}`,
    },
    {
      stepNumber: '03',
      title: 'Khuyến nghị & Tầm nhìn tương lai',
      targetSentenceLabel: 'Câu 02 (Final Thought)',
      openQuestionVi:
        'Chính phủ, doanh nghiệp hoặc cộng đồng cần hành động gì để tối ưu hóa kết quả dài hạn (không thêm luận điểm mới)?',
      ideaCueVi: `Gợi mở giải pháp: ${approach.stanceVi}`,
    },
  ];
}

function splitVietnameseSentences(text: string): string[] {
  const raw = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return raw;
}

function pickVocabSlice(vocabList: VocabItem[], startIdx: number, count: number): VocabItem[] {
  if (vocabList.length === 0) return [];
  const picked: VocabItem[] = [];
  for (let i = 0; i < count; i++) {
    picked.push(vocabList[(startIdx + i) % vocabList.length]);
  }
  return picked;
}

const BAND_STARTERS: Record<
  BandTierKey,
  {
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
> = {
  '4.5-5.5': {
    intro1: 'Nowadays, [Chủ đề chính] is very common in [Bối cảnh].',
    intro2: 'Although [Ý kiến trái chiều], I think that [Lập trường của bạn] because [Lý do chính].',
    body1P: 'First, [Luận điểm thân bài 1] can cause problems for [Đối tượng].',
    body1Explain: 'Because [Nguyên nhân A], [Chủ thể] often [Cơ chế B], and this leads to [Hệ quả C].',
    body1Ex: 'For example, in [Bối cảnh thực tế], [Bằng chứng cụ thể].',
    body1L: 'Therefore, [Chốt lại tác động ngắn gọn].',
    body2P: 'Second, [Chủ đề] also gives clear benefits to [Xã hội / Người dân].',
    body2Explain: 'When [Nguyên nhân A], [Chủ thể] can [Cơ chế B], so [Đối tượng] can get [Hệ quả C].',
    body2Ex: 'For example, [Ví dụ thực tế đơn giản].',
    body2L: 'As a result, [Chốt lại lợi ích chính].',
    concl1: 'In conclusion, although [Nhượng bộ ngắn], I still think that [Khẳng định lại quan điểm].',
    concl2: 'We should [Khuyến nghị hành động đơn giản] to make the situation better.',
  },
  '6.0-6.5': {
    intro1: 'Nowadays, [Chủ đề chính] has become increasingly common in [Bối cảnh].',
    intro2: 'Although [Ý kiến trái chiều], I believe that [Lập trường của bạn] if [Điều kiện].',
    body1P: 'On the one hand, [Luận điểm thân bài 1] can create noticeable challenges for [Đối tượng].',
    body1Explain: 'Because [Nguyên nhân A], [Chủ thể] often [Cơ chế B], which leads to [Hệ quả C].',
    body1Ex: 'For example, in [Bối cảnh thực tế], [Bằng chứng cụ thể].',
    body1L: 'As a result, [Chốt lại tác động nếu thiếu giải pháp].',
    body2P: 'On the other hand, [Chủ đề] brings substantial long-term benefits to [Xã hội / Kinh tế].',
    body2Explain: 'When [Nguyên nhân A], [Chủ thể] can [Cơ chế B], helping [Đối tượng] achieve [Hệ quả C].',
    body2Ex: 'A good example is [Ví dụ thực tế minh họa].',
    body2L: 'Therefore, the advantages clearly outweigh the drawbacks when [Điều kiện hỗ trợ].',
    concl1: 'In conclusion, although [Nhượng bộ ngắn hạn], I maintain that [Khẳng định lại quan điểm].',
    concl2: 'Governments and organizations should [Khuyến nghị hành động tương lai] to ensure sustainable results.',
  },
  '7.0-7.5': {
    intro1: 'In recent years, the rapid proliferation of [Chủ đề chính] has fundamentally reshaped [Bối cảnh].',
    intro2: 'While some raise valid concerns regarding [Rủi ro / Phản biện], I contend that [Lập trường] provided that [Điều kiện].',
    body1P: 'Admittedly, the rapid adoption of [Chủ đề] can trigger noticeable friction for [Đối tượng].',
    body1Explain: 'This occurs because [Nguyên nhân A], which compels [Chủ thể] to [Cơ chế B], ultimately resulting in [Hệ quả C].',
    body1Ex: 'For instance, in [Ngành / Quốc gia], [Dẫn chứng thực tế cụ thể].',
    body1L: 'Consequently, failing to address [Vấn đề B] risks intensifying [Hệ quả C].',
    body2P: 'Nevertheless, the long-term dividends of [Chủ đề] clearly outweigh these transitional hurdles.',
    body2Explain: 'By [Nguyên nhân A], [Chủ thể] are able to [Cơ chế B], thereby enabling [Đối tượng] to [Hệ quả C].',
    body2Ex: 'A compelling illustration of this is [Ví dụ chính sách / mô hình thực tế].',
    body2L: 'Hence, strategic intervention transforms [Thách thức] into sustainable progress.',
    concl1: 'In conclusion, while [Nhượng bộ], its capacity to [Lợi ích cốt lõi] makes this a largely positive trajectory.',
    concl2: 'Looking ahead, proactive [Giải pháp chính sách] will be essential to safeguard long-term equity.',
  },
  '8.0-9.0': {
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

export function buildSentenceBreakdowns(
  stageId: '01' | '02' | '03' | '04',
  approach: TopicApproach,
  vocabList: VocabItem[],
  targetBand: number
): SentenceBreakdownRow[] {
  const tierKey = getBandTierProfile(targetBand).tierKey;
  const starters = BAND_STARTERS[tierKey];

  if (stageId === '01') {
    const sents = splitVietnameseSentences(approach.translationScaffolds['01']);
    const hookText =
      sents[0] || approach.introVi;
    const thesisText =
      sents.slice(1).join(' ') || approach.stanceVi;

    return [
      {
        id: '01-s1',
        roleTitle: 'Câu 01 · Hook & Paraphrase đề bài',
        vietnameseSentence: hookText,
        starterStructureEn: starters.intro1,
        collocations: pickVocabSlice(vocabList, 0, 3),
      },
      {
        id: '01-s2',
        roleTitle: 'Câu 02 · Thesis Statement (Khẳng định lập trường)',
        vietnameseSentence: thesisText,
        starterStructureEn: starters.intro2,
        collocations: pickVocabSlice(vocabList, 3, 3),
      },
    ];
  }

  if (stageId === '02') {
    const b1 = approach.body1;
    return [
      {
        id: '02-p',
        roleTitle: '(P) Point — Tiền đề (A)',
        vietnameseSentence: b1.pointVi,
        starterStructureEn: starters.body1P,
        collocations: pickVocabSlice(vocabList, 4, 3),
      },
      {
        id: '02-e1',
        roleTitle: '(E) Explain — Cơ chế nhân–quả (A → B)',
        vietnameseSentence: `${b1.explainChain.causeA} ${b1.explainChain.mechanismB}`,
        starterStructureEn: starters.body1Explain,
        collocations: pickVocabSlice(vocabList, 7, 3),
      },
      {
        id: '02-e2',
        roleTitle: '(E) Example — Bằng chứng thực tế',
        vietnameseSentence: b1.exampleVi,
        starterStructureEn: starters.body1Ex,
        collocations: pickVocabSlice(vocabList, 10, 3),
      },
      {
        id: '02-l',
        roleTitle: '(L) Link — Hệ quả tất yếu (B → C)',
        vietnameseSentence: `${b1.explainChain.outcomeC} ${b1.linkVi}`,
        starterStructureEn: starters.body1L,
        collocations: pickVocabSlice(vocabList, 13, 3),
      },
    ];
  }

  if (stageId === '03') {
    const b2 = approach.body2;
    return [
      {
        id: '03-p',
        roleTitle: '(P) Point — Tiền đề (A)',
        vietnameseSentence: b2.pointVi,
        starterStructureEn: starters.body2P,
        collocations: pickVocabSlice(vocabList, 15, 3),
      },
      {
        id: '03-e1',
        roleTitle: '(E) Explain — Cơ chế nhân–quả (A → B)',
        vietnameseSentence: `${b2.explainChain.causeA} ${b2.explainChain.mechanismB}`,
        starterStructureEn: starters.body2Explain,
        collocations: pickVocabSlice(vocabList, 18, 3),
      },
      {
        id: '03-e2',
        roleTitle: '(E) Example — Bằng chứng thực tế',
        vietnameseSentence: b2.exampleVi,
        starterStructureEn: starters.body2Ex,
        collocations: pickVocabSlice(vocabList, 20, 3),
      },
      {
        id: '03-l',
        roleTitle: '(L) Link — Hệ quả tất yếu (B → C)',
        vietnameseSentence: `${b2.explainChain.outcomeC} ${b2.linkVi}`,
        starterStructureEn: starters.body2L,
        collocations: pickVocabSlice(vocabList, 23, 3),
      },
    ];
  }

  // Stage 04 Conclusion: 2 rows
  const sents = splitVietnameseSentences(approach.translationScaffolds['04']);
  let restateVi = sents[0] || approach.conclusionVi;
  let finalThoughtVi =
    sents.slice(1).join(' ') ||
    'Khuyến nghị hướng hành động hoặc tầm nhìn dài hạn để củng cố giải pháp bền vững.';

  if (sents.length <= 1 && approach.translationScaffolds['04'].includes(',')) {
    const commaParts = approach.translationScaffolds['04'].split(/,\s*với điều kiện|,\s*nhằm|,\s*qua đó/i);
    if (commaParts.length >= 2) {
      restateVi = commaParts[0].trim();
      finalThoughtVi = `Mở rộng hướng giải pháp bền vững: ${commaParts.slice(1).join(', ').trim()}`;
    }
  }

  return [
    {
      id: '04-s1',
      roleTitle: 'Câu 01 · Tái khẳng định lập trường (Restate Thesis)',
      vietnameseSentence: restateVi,
      starterStructureEn: starters.concl1,
      collocations: pickVocabSlice(vocabList, 1, 3),
    },
    {
      id: '04-s2',
      roleTitle: 'Câu 02 · Khuyến nghị tương lai / Góc nhìn mở rộng (Final Thought)',
      vietnameseSentence: finalThoughtVi,
      starterStructureEn: starters.concl2,
      collocations: pickVocabSlice(vocabList, Math.max(0, vocabList.length - 3), 3),
    },
  ];
}

export function buildStage06StarterReference(targetBand: number): Stage06StarterItem[] {
  const tierKey = getBandTierProfile(targetBand).tierKey;
  const s = BAND_STARTERS[tierKey];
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
