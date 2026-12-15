export type StageId = '00A' | '00B' | '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08';

export type WritingStageId = '01' | '02' | '03' | '04' | '05' | '06';

export type BandTierKey = '4.5-5.5' | '6.0-6.5' | '7.0-7.5' | '8.0-9.0';

export type EssayTypeKey =
  | 'pos_neg'
  | 'agree_disagree'
  | 'discuss_both'
  | 'adv_disadv'
  | 'cause_solution';

export interface VocabItem {
  id: string;
  stt: number;
  term: string;
  ipa: string;
  pos: string;
  meaningVi: string;
  exampleEn: string;
  exampleVi: string;
  usageTipVi?: string;
}

export interface PEELOutlineSection {
  pointVi: string;
  explainChain: {
    causeA: string;
    mechanismB: string;
    outcomeC: string;
  };
  exampleVi: string;
  linkVi: string;
}

export interface TemplateFrameSet {
  intro: string;
  body1: string;
  body2: string;
  conclusion: string;
}

export interface TopicApproach {
  id: string;
  titleVi: string;
  stanceEn: string;
  stanceVi: string;
  introVi: string;
  body1: PEELOutlineSection;
  body2: PEELOutlineSection;
  conclusionVi: string;
  templateFrames: TemplateFrameSet;
  bandTemplates?: Partial<Record<BandTierKey, TemplateFrameSet>>;
  translationScaffolds: {
    '01': string;
    '02': string;
    '03': string;
    '04': string;
    '05': string;
  };
}

export interface IELTSTopic {
  id: string;
  bandTier?: BandTierKey;
  essayTypeKey?: EssayTypeKey;
  examSourceVi?: string;
  categoryVi: string;
  questionTypeVi: string;
  titleVi: string;
  promptEn: string;
  promptVi: string;
  keywords: string[];
  pitfallsVi: string[];
  backgroundKnowledgeVi: {
    title: string;
    summary: string;
    keyFacts: string[];
  };
  vocabList: VocabItem[];
  approaches: TopicApproach[];
  independentPromptEn: string;
  independentPromptVi: string;
  isCustom?: boolean;
}

export interface CriterionScores {
  tr: number;
  cc: number;
  lr: number;
  gra: number;
  overallBand: number;
}

export interface WritingErrorItem {
  errorGroup: 'TR' | 'CC' | 'LR' | 'GRA' | 'Logic A→B→C';
  wrongQuote: string;
  explanationVi: string;
  correctedBand75: string;
  improvementPrincipleVi: string;
}

export interface StageEvaluation {
  stageId: WritingStageId;
  submittedAt: string;
  learnerText: string;
  wordCount: number;
  scores: CriterionScores;
  passed: boolean;
  peelLogicScore: {
    pointClear: boolean;
    abcChainScore: number;
    exampleRelevant: boolean;
    linkStrong: boolean;
    logicCommentVi: string;
  };
  summaryVi: string;
  criteriaFeedback: {
    trVi: string;
    ccVi: string;
    lrVi: string;
    graVi: string;
  };
  errors: WritingErrorItem[];
  modelUpgradeEn: string;
}

export interface Stage07Table1Row {
  stt: number;
  stageLabel: string;
  errorCategory: string;
  studentQuote: string;
  rootCauseVi: string;
}

export interface Stage07Table2Row {
  stt: number;
  originalSentence: string;
  band75Sentence: string;
  improvementPrincipleVi: string;
}

export interface Stage07Report {
  generatedAt: string;
  overallSummaryVi: string;
  strengthsVi: string[];
  nextPrioritiesVi: string[];
  table1Errors: Stage07Table1Row[];
  table2Upgrades: Stage07Table2Row[];
}

export interface Stage08ReviewResult {
  completedAt?: string;
  lastScorePercent: number;
  passed90: boolean;
  attempts: number;
  decision?: 'stay' | 'level_up';
  promotedToBand?: number;
}

export interface Stage00BProgress {
  copiedToNotebook: boolean;
  flashcardStatus: Record<string, 'mastered' | 'review'>;
  flashcardsCompleted: boolean;
  quizPassed100: boolean;
  unmasteredIds: string[];
  quizAttempts: number;
}

export interface Stage06Brainstorm {
  intro: string;
  body1: string;
  body2: string;
  conclusion: string;
}

export interface TopicProgress {
  topicId: string;
  selectedApproachId: string;
  stage00ACompleted: boolean;
  stage00B: Stage00BProgress;
  unlockedStage: StageId;
  drafts: Partial<Record<WritingStageId, string>>;
  stage06Brainstorm?: Stage06Brainstorm;
  evaluations: Partial<Record<WritingStageId, StageEvaluation>>;
  evaluationHistory: StageEvaluation[];
  stage07Report?: Stage07Report;
  stage08Review?: Stage08ReviewResult;
  progressResetAt?: string;
}

export interface BandLevelRecord {
  fromBand: number;
  toBand: number;
  tierKey: BandTierKey;
  completedAt: string;
  stage08ScorePercent: number;
  completedTopics: {
    topicId: string;
    questionTypeVi: string;
    titleVi: string;
    examSourceVi?: string;
    achievedBand: number;
  }[];
}

export type LearnerAccessStatus = 'active' | 'pending' | 'expired' | 'locked';

export type AdminAccessAction =
  | 'grant_months'
  | 'reduce_months'
  | 'set_expiry'
  | 'approve'
  | 'lock'
  | 'unlock';

export interface LearnerProfile {
  id: string;
  ownerUid?: string;
  fullName: string;
  email: string;
  dob: string;
  currentBand: number;
  targetBand: number;
  isDemo?: boolean;
  accessStatus?: LearnerAccessStatus;
  expiresAt?: string;
  grantedMonths?: number;
  accessUpdatedAt?: string;
  createdAt: string;
  lastActiveAt: string;
  activeTopicId: string;
  topicProgress: Record<string, TopicProgress>;
  levelHistory?: BandLevelRecord[];
}

export interface QuickLearnerSummary {
  id: string;
  fullName: string;
  email: string;
  dob: string;
  currentBand: number;
  targetBand: number;
  isDemo?: boolean;
  lastActiveAt: string;
  activeTopicId: string;
  highestStage: StageId;
  latestOverallBand?: number;
}

export interface OwnerSessionInfo {
  fullName: string;
  email: string;
  role: 'owner';
}
