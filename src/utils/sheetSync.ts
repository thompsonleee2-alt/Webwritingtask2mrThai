import type {
  IELTSTopic,
  LearnerProfile,
  StageEvaluation,
  StageId,
  WritingStageId,
} from '../types';
import { parseJsonResponse } from './safeFetch';

export interface SheetLearnerPayload {
  timestamp: string;
  action: 'register' | 'login' | 'progress';
  fullName: string;
  email: string;
  dob: string;
  currentBand: number;
  targetBand: number;
  learnerId: string;
  activeTopicId: string;
  activeTopicTitle: string;
  unlockedStage: StageId;
  quizPassed100: boolean;
  completedEvalCount: number;
  latestOverallBand: number | null;
  stageSummary: string;
  source: string;
}

export interface SheetFetchResult {
  configured: boolean;
  needsScriptUpdate: boolean;
  learners: LearnerProfile[];
}

const STAGE_ORDER: WritingStageId[] = ['01', '02', '03', '04', '05', '06'];

export function buildSheetSummaryPayload(
  learner: LearnerProfile,
  action: 'register' | 'login' | 'progress',
  topics: IELTSTopic[]
): SheetLearnerPayload {
  const prog = learner.topicProgress[learner.activeTopicId];
  const topicObj = topics.find((t) => t.id === learner.activeTopicId);
  const evalEntries = STAGE_ORDER.map((st) => prog?.evaluations?.[st]).filter(
    (ev): ev is StageEvaluation => Boolean(ev)
  );
  const latestEv =
    (prog?.evaluationHistory || []).slice(-1)[0] || evalEntries[evalEntries.length - 1];
  const stageSummary = evalEntries
    .map((ev) => `${ev.stageId}:${ev.scores.overallBand.toFixed(1)}`)
    .join(' | ');

  return {
    timestamp: learner.lastActiveAt || new Date().toISOString(),
    action,
    fullName: learner.fullName,
    email: learner.email,
    dob: learner.dob,
    currentBand: learner.currentBand,
    targetBand: learner.targetBand,
    learnerId: learner.id,
    activeTopicId: learner.activeTopicId,
    activeTopicTitle: topicObj?.titleVi || learner.activeTopicId,
    unlockedStage: prog?.unlockedStage || '00A',
    quizPassed100: Boolean(prog?.stage00B?.quizPassed100),
    completedEvalCount: evalEntries.length,
    latestOverallBand: latestEv ? latestEv.scores.overallBand : null,
    stageSummary,
    source: 'trainers-for-writing-task-02',
  };
}

export function getBasicProgressSignature(learner: LearnerProfile): string {
  const prog = learner.topicProgress[learner.activeTopicId];
  const evalSig = STAGE_ORDER.map((st) => {
    const ev = prog?.evaluations?.[st];
    return ev ? `${st}:${ev.scores.overallBand}` : '';
  })
    .filter(Boolean)
    .join(',');
  return [
    learner.activeTopicId,
    learner.currentBand,
    learner.targetBand,
    prog?.unlockedStage || '00A',
    prog?.stage00ACompleted ? '1' : '0',
    prog?.stage00B?.quizPassed100 ? '1' : '0',
    evalSig,
  ].join('|');
}

export async function pushLearnerSummaryToSheet(
  learner: LearnerProfile,
  action: 'register' | 'login' | 'progress',
  topics: IELTSTopic[]
): Promise<void> {
  if (learner.isDemo) return;
  const payload = buildSheetSummaryPayload(learner, action, topics);
  const clientWebhookUrl = (import.meta.env.VITE_APPS_SCRIPT_WEBHOOK_URL || '').trim();

  if (clientWebhookUrl) {
    try {
      await fetch(clientWebhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
    } catch {
      // non-blocking
    }
    return;
  }

  try {
    await fetch('/api/learners/sheet-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // non-blocking
  }
}

function normalizeStageId(raw: unknown): StageId {
  const valid: StageId[] = ['00A', '00B', '01', '02', '03', '04', '05', '06', '07', '08'];
  return valid.includes(raw as StageId) ? (raw as StageId) : '00A';
}

function sheetRowToLearnerProfile(row: Record<string, unknown>): LearnerProfile | null {
  const email = String(row.email || '').trim().toLowerCase();
  const fullName = String(row.fullName || '').trim();
  if (!email && !fullName) return null;

  const id = String(row.learnerId || `sheet-${email || Math.random().toString(36).slice(2, 8)}`);
  const timestamp = String(row.timestamp || new Date().toISOString());
  const dob = String(row.dob || '');
  const currentBand = Number(row.currentBand) || 5.5;
  const targetBand = Number(row.targetBand) || 6.5;
  const activeTopicId = String(row.activeTopicId || 'topic-ai-automation');
  const unlockedStage = normalizeStageId(row.unlockedStage);
  const quizPassed100 =
    row.quizPassed100 === true ||
    String(row.quizPassed100).toLowerCase() === 'true' ||
    String(row.quizPassed100) === '1';
  const stageSummaryRaw = String(row.stageSummary || '').trim();
  const latestBandNum = Number(row.latestOverallBand);

  const evaluations: Partial<Record<WritingStageId, StageEvaluation>> = {};
  const evaluationHistory: StageEvaluation[] = [];

  if (stageSummaryRaw) {
    stageSummaryRaw.split('|').forEach((part) => {
      const [stRaw, bandRaw] = part.split(':').map((s) => s.trim());
      if (STAGE_ORDER.includes(stRaw as WritingStageId)) {
        const st = stRaw as WritingStageId;
        const band = Number(bandRaw) || latestBandNum || currentBand;
        const ev: StageEvaluation = {
          stageId: st,
          submittedAt: timestamp,
          learnerText: `[Đồng bộ tiến độ từ Google Sheet] Đã hoàn thành Giai đoạn ${st} (Band ${band.toFixed(1)}).`,
          wordCount: 0,
          scores: { tr: band, cc: band, lr: band, gra: band, overallBand: band },
          passed: true,
          peelLogicScore: {
            pointClear: true,
            abcChainScore: 8,
            exampleRelevant: true,
            linkStrong: true,
            logicCommentVi: 'Đồng bộ từ Google Sheet',
          },
          summaryVi: `Đạt Band ${band.toFixed(1)} (đồng bộ từ Google Sheet).`,
          criteriaFeedback: { trVi: '', ccVi: '', lrVi: '', graVi: '' },
          errors: [],
          modelUpgradeEn: '',
        };
        evaluations[st] = ev;
        evaluationHistory.push(ev);
      }
    });
  } else if (Number.isFinite(latestBandNum) && latestBandNum > 0) {
    const completedCount = Math.min(6, Math.max(0, Number(row.completedEvalCount) || 0));
    for (let i = 0; i < completedCount; i++) {
      const st = STAGE_ORDER[i];
      const ev: StageEvaluation = {
        stageId: st,
        submittedAt: timestamp,
        learnerText: `[Đồng bộ tiến độ từ Google Sheet] Hoàn thành Giai đoạn ${st}.`,
        wordCount: 0,
        scores: {
          tr: latestBandNum,
          cc: latestBandNum,
          lr: latestBandNum,
          gra: latestBandNum,
          overallBand: latestBandNum,
        },
        passed: true,
        peelLogicScore: {
          pointClear: true,
          abcChainScore: 8,
          exampleRelevant: true,
          linkStrong: true,
          logicCommentVi: 'Đồng bộ từ Google Sheet',
        },
        summaryVi: `Band gần nhất: ${latestBandNum.toFixed(1)} (đồng bộ từ Google Sheet).`,
        criteriaFeedback: { trVi: '', ccVi: '', lrVi: '', graVi: '' },
        errors: [],
        modelUpgradeEn: '',
      };
      evaluations[st] = ev;
      evaluationHistory.push(ev);
    }
  }

  return {
    id,
    fullName: fullName || email,
    email,
    dob,
    currentBand,
    targetBand,
    isDemo: false,
    createdAt: timestamp,
    lastActiveAt: timestamp,
    activeTopicId,
    topicProgress: {
      [activeTopicId]: {
        topicId: activeTopicId,
        selectedApproachId: '',
        stage00ACompleted: unlockedStage !== '00A',
        stage00B: {
          copiedToNotebook: quizPassed100,
          flashcardStatus: {},
          flashcardsCompleted: quizPassed100,
          quizPassed100,
          unmasteredIds: [],
          quizAttempts: quizPassed100 ? 1 : 0,
        },
        unlockedStage,
        drafts: {},
        evaluations,
        evaluationHistory,
      },
    },
  };
}

export async function fetchLearnersFromSheet(ownerToken?: string): Promise<SheetFetchResult> {
  const clientWebhookUrl = (import.meta.env.VITE_APPS_SCRIPT_WEBHOOK_URL || '').trim();

  if (clientWebhookUrl) {
    try {
      const sep = clientWebhookUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${clientWebhookUrl}${sep}action=list&t=${Date.now()}`);
      const data = await parseJsonResponse<{
        ok?: boolean;
        learners?: Record<string, unknown>[];
      }>(res);
      if (Array.isArray(data.learners)) {
        const parsed = data.learners
          .map(sheetRowToLearnerProfile)
          .filter((item): item is LearnerProfile => Boolean(item));
        return { configured: true, needsScriptUpdate: false, learners: parsed };
      }
      return { configured: true, needsScriptUpdate: true, learners: [] };
    } catch {
      // Fallback to server proxy below if CORS/network issue
    }
  }

  if (
    ownerToken &&
    !ownerToken.startsWith('local-owner-') &&
    !ownerToken.startsWith('firebase-owner-')
  ) {
    try {
      const res = await fetch('/api/admin/sheet-learners', {
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      if (res.ok) {
        const data = await parseJsonResponse<{
          configured?: boolean;
          needsScriptUpdate?: boolean;
          learners?: Record<string, unknown>[];
        }>(res);
        const parsed = (data.learners || [])
          .map(sheetRowToLearnerProfile)
          .filter((item): item is LearnerProfile => Boolean(item));
        return {
          configured: Boolean(data.configured),
          needsScriptUpdate: Boolean(data.needsScriptUpdate),
          learners: parsed,
        };
      }
    } catch {
      // ignore offline
    }
  }

  return { configured: Boolean(clientWebhookUrl), needsScriptUpdate: false, learners: [] };
}
