import type {
  AdminAccessAction,
  IELTSTopic,
  LearnerAccessStatus,
  LearnerProfile,
  StageEvaluation,
  StageId,
  WritingStageId,
} from '../types.ts';
import { computeEffectiveAccessStatus } from './accessControl.ts';
import { isApiUnavailableError, parseJsonResponse } from './safeFetch.ts';

export interface SheetLearnerPayload {
  timestamp: string;
  action: 'register' | 'login' | 'progress' | 'admin_access' | 'delete_learner';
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
  accessStatus?: LearnerAccessStatus;
  expiresAt?: string;
  grantedMonths?: number;
}

export interface SheetFetchResult {
  configured: boolean;
  needsScriptUpdate: boolean;
  fetchFailed?: boolean;
  learners: LearnerProfile[];
  deletedEmails?: string[];
  deletedIds?: string[];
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
    accessStatus: computeEffectiveAccessStatus(learner),
    expiresAt: learner.expiresAt || '',
    grantedMonths: learner.grantedMonths || 0,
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

  // 1. Prefer server-side proxy when Express backend has webhook URL (immune to Brave Shields / adblockers)
  try {
    const res = await fetch('/api/learners/sheet-sync', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await parseJsonResponse<{ forwarded?: boolean }>(res);
      if (data.forwarded) return;
    }
  } catch {
    // Static host or offline: fall back to direct browser webhook below
  }

  // 2. Direct client webhook fallback for static shared preview links
  const clientWebhookUrl = (import.meta?.env?.VITE_APPS_SCRIPT_WEBHOOK_URL || '').trim();
  if (clientWebhookUrl) {
    try {
      await fetch(clientWebhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'omit',
        cache: 'no-store',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
    } catch {
      // non-blocking
    }
  }
}

function normalizeStageId(raw: unknown): StageId {
  const s = String(raw ?? '').trim();
  // Google Sheets strips leading zeros on strings like "01" -> 1
  const padded = /^[1-8]$/.test(s) ? `0${s}` : s;
  const valid: StageId[] = ['00A', '00B', '01', '02', '03', '04', '05', '06', '07', '08'];
  return valid.includes(padded as StageId) ? (padded as StageId) : '00A';
}

function normalizeTimestampIso(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s) return new Date(0).toISOString();
  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? new Date(0).toISOString() : parsed.toISOString();
}

function normalizeDob(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
    return s.slice(0, 10);
  }
  return s;
}

const LEGACY_FAKE_IDS = new Set(['learner-sample-hoang-nam', 'learner-sample-thao-vy']);
const LEGACY_FAKE_EMAILS = new Set([
  'hoangnam.study@gmail.com',
  'thaovy.ielts@gmail.com',
  'hoangnam.ielts@gmail.com',
  'thaovy.writing@gmail.com',
]);

export function sheetRowToLearnerProfile(row: Record<string, unknown>): LearnerProfile | null {
  const email = String(row.email || '').trim().toLowerCase();
  const fullName = String(row.fullName || '').trim();
  if (!email && !fullName) return null;

  const id = String(row.learnerId || `sheet-${email || Math.random().toString(36).slice(2, 8)}`);
  if (LEGACY_FAKE_IDS.has(id) || LEGACY_FAKE_EMAILS.has(email)) return null;
  const timestamp = normalizeTimestampIso(row.timestamp);
  const dob = normalizeDob(row.dob);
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

  const validStatuses: LearnerAccessStatus[] = ['active', 'pending', 'expired', 'locked'];
  const rawAccess = String(row.accessStatus ?? row.status ?? '').trim().toLowerCase();
  // Bảo toàn 100% học viên đang học sẵn trên Sheet: cột status trống hoặc 'approved' -> active
  const accessStatus: LearnerAccessStatus =
    !rawAccess || rawAccess === 'approved'
      ? 'active'
      : validStatuses.includes(rawAccess as LearnerAccessStatus)
        ? (rawAccess as LearnerAccessStatus)
        : 'active';
  const expiresAt = String(row.expiresAt || '').trim();
  const grantedMonths = Math.max(0, Number(row.grantedMonths) || 0);
  const rowAction = String(row.action || '').trim().toLowerCase();
  const isAdminActionRow = [
    'admin_access',
    'grant_months',
    'reduce_months',
    'set_expiry',
    'approve',
    'lock',
    'unlock',
  ].includes(rowAction);

  return {
    id,
    fullName: fullName || email,
    email,
    dob,
    currentBand,
    targetBand,
    isDemo: false,
    accessStatus,
    expiresAt,
    grantedMonths,
    ...(isAdminActionRow ? { accessUpdatedAt: timestamp } : {}),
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

export async function pushSheetEventDirectFallback(
  payload: Record<string, unknown>
): Promise<void> {
  const clientWebhookUrl = (import.meta?.env?.VITE_APPS_SCRIPT_WEBHOOK_URL || '').trim();
  if (!clientWebhookUrl) return;
  try {
    await fetch(clientWebhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      credentials: 'omit',
      cache: 'no-store',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        source: 'trainers-for-writing-task-02',
        ...payload,
      }),
    });
  } catch {
    // non-blocking
  }
}

export async function callAppsScriptAdminActionDirect(params: {
  action: AdminAccessAction | 'delete';
  email: string;
  learnerId: string;
  months?: number;
  learner?: LearnerProfile;
  topics?: IELTSTopic[];
}): Promise<boolean> {
  const clientWebhookUrl = (import.meta?.env?.VITE_APPS_SCRIPT_WEBHOOK_URL || '').trim();
  if (!clientWebhookUrl) return false;

  const cleanEmail = params.email.trim().toLowerCase();

  // For reduce_months / set_expiry, POST admin_access directly so both legacy and updated Apps Script write exact status/expiresAt/grantedMonths (including 0)
  if (
    (params.action === 'reduce_months' || params.action === 'set_expiry') &&
    params.learner
  ) {
    const summary = buildSheetSummaryPayload(params.learner, 'progress', params.topics || []);
    await pushSheetEventDirectFallback({
      ...summary,
      action: 'admin_access',
      timestamp: params.learner.accessUpdatedAt || new Date().toISOString(),
      accessStatus: params.learner.accessStatus || 'active',
      expiresAt: params.learner.expiresAt || '',
      grantedMonths: params.learner.grantedMonths || 0,
    });
    return true;
  }

  const sep = clientWebhookUrl.includes('?') ? '&' : '?';
  const qs = new URLSearchParams({
    action: params.action,
    email: cleanEmail,
    learnerId: params.learnerId,
    t: String(Date.now()),
  });
  if (params.action === 'grant_months' && params.months) {
    qs.set('months', String(params.months));
  }
  if (params.learner && params.action !== 'delete') {
    if (params.learner.expiresAt) qs.set('expiresAt', params.learner.expiresAt);
    if (typeof params.learner.grantedMonths === 'number') {
      qs.set('grantedMonths', String(params.learner.grantedMonths));
    }
  }

  try {
    const res = await fetch(`${clientWebhookUrl}${sep}${qs.toString()}`, {
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'follow',
    });
    if (res.ok) return true;
  } catch {
    // Fall back to POST no-cors below if browser shields block reading GET
  }

  if (params.action === 'delete') {
    await pushSheetEventDirectFallback({
      action: 'delete_learner',
      learnerId: params.learnerId,
      email: cleanEmail,
      timestamp: new Date().toISOString(),
    });
    return true;
  }

  if (params.learner) {
    const summary = buildSheetSummaryPayload(params.learner, 'progress', params.topics || []);
    await pushSheetEventDirectFallback({
      ...summary,
      action: 'admin_access',
      timestamp: params.learner.accessUpdatedAt || new Date().toISOString(),
      accessStatus: params.learner.accessStatus || 'active',
      expiresAt: params.learner.expiresAt || '',
      grantedMonths: params.learner.grantedMonths || 0,
    });
    return true;
  }
  return false;
}

export async function pushAdminAccessUpdateToSheet(
  learner: LearnerProfile,
  topics: IELTSTopic[],
  action: AdminAccessAction = 'grant_months',
  months?: number
): Promise<void> {
  await callAppsScriptAdminActionDirect({
    action,
    email: learner.email,
    learnerId: learner.id,
    months,
    learner,
    topics,
  });
}

export async function pushDeleteLearnerToSheet(
  learnerId: string,
  email: string
): Promise<void> {
  await callAppsScriptAdminActionDirect({
    action: 'delete',
    email,
    learnerId,
  });
}

export async function checkLearnerAccessRemote(
  learnerId: string,
  email: string
): Promise<{
  checked: boolean;
  deleted?: boolean;
  found?: boolean;
  accessStatus?: LearnerAccessStatus;
  expiresAt?: string;
  grantedMonths?: number;
}> {
  // 1. Prefer Express API (handles both server DB and Google Sheet server-side)
  try {
    const res = await fetch(
      `/api/learners/${encodeURIComponent(learnerId)}/access-status?email=${encodeURIComponent(email)}&t=${Date.now()}`,
      { cache: 'no-store' }
    );
    if (res.ok) {
      const data = await parseJsonResponse<{
        deleted?: boolean;
        found?: boolean;
        accessStatus?: LearnerAccessStatus;
        expiresAt?: string;
        grantedMonths?: number;
      }>(res);
      return {
        checked: true,
        deleted: Boolean(data.deleted),
        found: data.found,
        accessStatus: data.accessStatus,
        expiresAt: data.expiresAt,
        grantedMonths: data.grantedMonths,
      };
    }
  } catch (err) {
    if (!isApiUnavailableError(err)) {
      return { checked: false };
    }
  }

  // 2. Fallback direct Apps Script check_access for static shared preview links
  const clientWebhookUrl = (import.meta?.env?.VITE_APPS_SCRIPT_WEBHOOK_URL || '').trim();
  if (clientWebhookUrl) {
    try {
      const sep = clientWebhookUrl.includes('?') ? '&' : '?';
      const res = await fetch(
        `${clientWebhookUrl}${sep}action=check_access&learnerId=${encodeURIComponent(learnerId)}&email=${encodeURIComponent(email)}&t=${Date.now()}`,
        {
          cache: 'no-store',
          credentials: 'omit',
          redirect: 'follow',
        }
      );
      const data = await parseJsonResponse<{
        deleted?: boolean;
        explicitDeleted?: boolean;
        found?: boolean;
        accessStatus?: string;
        status?: string;
        expiresAt?: string;
        grantedMonths?: number;
      }>(res);
      const rawStatus = String(data.accessStatus ?? data.status ?? '').trim().toLowerCase();
      const validStatuses: LearnerAccessStatus[] = ['active', 'pending', 'expired', 'locked'];
      const normalizedStatus: LearnerAccessStatus =
        !rawStatus || rawStatus === 'approved'
          ? 'active'
          : validStatuses.includes(rawStatus as LearnerAccessStatus)
            ? (rawStatus as LearnerAccessStatus)
            : 'active';
      return {
        checked: true,
        deleted: Boolean(data.explicitDeleted),
        found: Boolean(data.found),
        accessStatus: normalizedStatus,
        expiresAt: data.expiresAt,
        grantedMonths: data.grantedMonths,
      };
    } catch {
      return { checked: false };
    }
  }

  return { checked: false };
}

export async function fetchLearnersFromSheet(
  ownerToken?: string,
  firebaseIdToken?: string
): Promise<SheetFetchResult> {
  const clientWebhookUrl = (import.meta?.env?.VITE_APPS_SCRIPT_WEBHOOK_URL || '').trim();

  // 1. Prefer same-origin server proxy first when logged in with a server owner token (bypasses Brave Shields / CORS)
  if (
    (ownerToken &&
      !ownerToken.startsWith('local-owner-') &&
      !ownerToken.startsWith('firebase-owner-')) ||
    firebaseIdToken
  ) {
    try {
      const headers: Record<string, string> = {};
      if (ownerToken && !ownerToken.startsWith('local-owner-') && !ownerToken.startsWith('firebase-owner-')) {
        headers.Authorization = `Bearer ${ownerToken}`;
      }
      if (firebaseIdToken) {
        headers['X-Firebase-Id-Token'] = firebaseIdToken;
      }
      const res = await fetch(`/api/admin/sheet-learners?t=${Date.now()}`, {
        cache: 'no-store',
        headers,
      });
      if (res.ok) {
        const data = await parseJsonResponse<{
          configured?: boolean;
          needsScriptUpdate?: boolean;
          fetchFailed?: boolean;
          learners?: Record<string, unknown>[];
          deletedEmails?: string[];
          deletedIds?: string[];
        }>(res);
        if (data.configured && !data.fetchFailed) {
          const parsed = (data.learners || [])
            .map(sheetRowToLearnerProfile)
            .filter((item): item is LearnerProfile => Boolean(item));
          return {
            configured: true,
            needsScriptUpdate: Boolean(data.needsScriptUpdate),
            fetchFailed: false,
            learners: parsed,
            deletedEmails: Array.isArray(data.deletedEmails) ? data.deletedEmails : [],
            deletedIds: Array.isArray(data.deletedIds) ? data.deletedIds : [],
          };
        }
      }
    } catch {
      // Fall through to direct browser fetch below
    }
  }

  // 2. Direct browser fetch for static shared preview links
  if (clientWebhookUrl) {
    try {
      const sep = clientWebhookUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${clientWebhookUrl}${sep}action=list&t=${Date.now()}`, {
        cache: 'no-store',
        credentials: 'omit',
        redirect: 'follow',
      });
      const data = await parseJsonResponse<{
        ok?: boolean;
        learners?: Record<string, unknown>[];
        deletedEmails?: string[];
        deletedIds?: string[];
      }>(res);
      if (Array.isArray(data.learners)) {
        const parsed = data.learners
          .map(sheetRowToLearnerProfile)
          .filter((item): item is LearnerProfile => Boolean(item));
        return {
          configured: true,
          needsScriptUpdate: false,
          fetchFailed: false,
          learners: parsed,
          deletedEmails: Array.isArray(data.deletedEmails) ? data.deletedEmails : [],
          deletedIds: Array.isArray(data.deletedIds) ? data.deletedIds : [],
        };
      }
      return { configured: true, needsScriptUpdate: true, fetchFailed: false, learners: [] };
    } catch {
      return { configured: true, needsScriptUpdate: false, fetchFailed: true, learners: [] };
    }
  }

  return { configured: false, needsScriptUpdate: false, fetchFailed: false, learners: [] };
}
