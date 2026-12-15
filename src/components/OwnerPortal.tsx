import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  Eye,
  FileSpreadsheet,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { auth, OWNER_FIREBASE_EMAIL } from '../firebase';
import type {
  AdminAccessAction,
  IELTSTopic,
  LearnerAccessStatus,
  LearnerProfile,
  OwnerSessionInfo,
  StageEvaluation,
  StageId,
  WritingStageId,
} from '../types';
import {
  applyAdminAccessAction,
  computeEffectiveAccessStatus,
  formatAccessDateDDMMYYYY,
  toLocalDateInputValue,
  type AdminAccessMutationOptions,
} from '../utils/accessControl';
import { getTopicsVisibleForLearner } from '../utils/bandRules';
import {
  deleteFirestoreLearner,
  resetFirestoreLearnerStage,
  subscribeAllFirestoreLearners,
  syncFirestoreLearnerProgressAsAdmin,
  updateFirestoreLearnerAccess,
} from '../utils/firestoreSync';
import { isApiUnavailableError, parseJsonResponse, runAiJob } from '../utils/safeFetch';
import {
  fetchLearnersFromSheet,
  pushAdminAccessUpdateToSheet,
  pushDeleteLearnerToSheet,
  pushLearnerSummaryToSheet,
} from '../utils/sheetSync';
import {
  getLocalAllLearners,
  isLocallyDeleted,
  isLocalOwnerToken,
  localDeleteLearner,
  localResetLearnerStage,
  localUpdateLearnerAccess,
  localUpsertLearnerSnapshot,
} from '../utils/localLearnerStore';
import { getLearnerProgressWeight, mergeLearnerProfiles } from '../utils/progressMerge';

interface OwnerPortalProps {
  owner: OwnerSessionInfo;
  ownerToken: string;
  firebaseUser: User | null;
  topics: IELTSTopic[];
  onConnectOwnerGoogle: () => Promise<void>;
  onRefreshOwnerSession?: (token: string, owner: OwnerSessionInfo) => void;
  onRequireOwnerReauth?: (message: string) => void;
  onLogoutOwner: () => void;
  onTopicAdded: (topic: IELTSTopic) => void;
  onBackToStudio: () => void;
}

const STAGE_CONTROL_OPTIONS: { id: StageId; label: string }[] = [
  { id: '00A', label: 'Nền tảng 01 · Phân tích PEEL' },
  { id: '00B', label: 'Nền tảng 02 · Từ vựng 100%' },
  { id: '01', label: 'Giai đoạn 01 · Mở bài' },
  { id: '02', label: 'Giai đoạn 02 · Thân bài 01' },
  { id: '03', label: 'Giai đoạn 03 · Thân bài 02' },
  { id: '04', label: 'Giai đoạn 04 · Kết luận' },
  { id: '05', label: 'Giai đoạn 05 · Cả bài' },
  { id: '06', label: 'Giai đoạn 06 · Tự viết độc lập' },
  { id: '07', label: 'Giai đoạn 07 · Báo cáo cải thiện' },
  { id: '08', label: 'Giai đoạn 08 · Ôn tập & Lên Band' },
];

const APPS_SCRIPT_2WAY_CODE = `const SHEET_NAME = 'HocVien';
const DELETED_SHEET_NAME = 'DaXoa';
const HEADERS = [
  'timestamp', 'action', 'fullName', 'email', 'dob',
  'currentBand', 'targetBand', 'learnerId', 'activeTopicId',
  'activeTopicTitle', 'unlockedStage', 'quizPassed100',
  'completedEvalCount', 'latestOverallBand', 'stageSummary', 'source',
  'accessStatus', 'expiresAt', 'grantedMonths'
];
const DELETED_HEADERS = ['email', 'learnerId', 'deletedAt'];

function getOrInitSheet(ss) {
  ss = ss || SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  } else if (sheet.getLastColumn() < HEADERS.length) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  return sheet;
}

function getOrInitDeletedSheet(ss) {
  ss = ss || SpreadsheetApp.getActiveSpreadsheet();
  let delSheet = ss.getSheetByName(DELETED_SHEET_NAME);
  if (!delSheet) {
    delSheet = ss.insertSheet(DELETED_SHEET_NAME);
    delSheet.appendRow(DELETED_HEADERS);
  } else if (delSheet.getLastRow() === 0) {
    delSheet.appendRow(DELETED_HEADERS);
  }
  return delSheet;
}

function getDeletedSets(ss) {
  const delSheet = getOrInitDeletedSheet(ss);
  const emails = {};
  const ids = {};
  const lastRow = delSheet.getLastRow();
  if (lastRow >= 2) {
    const vals = delSheet.getRange(2, 1, lastRow - 1, 2).getValues();
    for (let i = 0; i < vals.length; i++) {
      const em = String(vals[i][0] || '').trim().toLowerCase();
      const lid = String(vals[i][1] || '').trim();
      if (em) emails[em] = true;
      if (lid) ids[lid] = true;
    }
  }
  return { emails: emails, ids: ids };
}

function isDeletedInSheet(ss, email, learnerId) {
  const sets = getDeletedSets(ss);
  const em = String(email || '').trim().toLowerCase();
  const lid = String(learnerId || '').trim();
  return Boolean((em && sets.emails[em]) || (lid && sets.ids[lid]));
}

function addToDeletedSheet(ss, email, learnerId) {
  const delSheet = getOrInitDeletedSheet(ss);
  const em = String(email || '').trim().toLowerCase();
  const lid = String(learnerId || '').trim();
  if (!em && !lid) return;
  if (!isDeletedInSheet(ss, em, lid)) {
    delSheet.appendRow([em, lid, new Date().toISOString()]);
  }
}

function removeFromDeletedSheet(ss, email, learnerId) {
  const delSheet = getOrInitDeletedSheet(ss);
  const lastRow = delSheet.getLastRow();
  if (lastRow < 2) return;
  const em = String(email || '').trim().toLowerCase();
  const lid = String(learnerId || '').trim();
  const vals = delSheet.getRange(2, 1, lastRow - 1, 2).getValues();
  for (let i = vals.length - 1; i >= 0; i--) {
    const rEmail = String(vals[i][0] || '').trim().toLowerCase();
    const rId = String(vals[i][1] || '').trim();
    if ((em && rEmail === em) || (lid && rId === lid)) {
      delSheet.deleteRow(i + 2);
    }
  }
}

function findMatchingRowsInHocVien(sheet, email, learnerId) {
  const lastRow = sheet.getLastRow();
  const matched = [];
  if (lastRow < 2) return matched;
  const em = String(email || '').trim().toLowerCase();
  const lid = String(learnerId || '').trim();
  const colCount = Math.min(sheet.getLastColumn(), HEADERS.length);
  const vals = sheet.getRange(2, 1, lastRow - 1, colCount).getValues();
  for (let i = 0; i < vals.length; i++) {
    const rEmail = colCount >= 4 ? String(vals[i][3] || '').trim().toLowerCase() : '';
    const rId = colCount >= 8 ? String(vals[i][7] || '').trim() : '';
    if ((em && rEmail === em) || (lid && rId === lid)) {
      matched.push(i + 2);
    }
  }
  return matched;
}

function normalizeSheetStatus(raw) {
  const s = String(raw == null ? '' : raw).trim().toLowerCase();
  if (!s || s === 'approved') return 'active';
  if (s === 'active' || s === 'pending' || s === 'expired' || s === 'locked') return s;
  return 'active';
}

function addMonthsIso(baseIso, monthsToAdd) {
  const safeMonths = Math.max(1, Math.min(24, Math.floor(Number(monthsToAdd) || 1)));
  const nowMs = Date.now();
  const baseMs = baseIso ? new Date(baseIso).getTime() : NaN;
  const start = (!isNaN(baseMs) && baseMs > nowMs) ? new Date(baseMs) : new Date(nowMs);
  const day = start.getDate();
  const next = new Date(start.getTime());
  next.setMonth(next.getMonth() + safeMonths);
  if (next.getDate() < day) next.setDate(0);
  return next.toISOString();
}

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getOrInitSheet(ss);
    const email = String(data.email || '').trim().toLowerCase();
    const learnerId = String(data.learnerId || '').trim();
    const action = String(data.action || 'register');

    if (action === 'delete_learner' || action === 'delete') {
      const rows = findMatchingRowsInHocVien(sheet, email, learnerId);
      for (let i = rows.length - 1; i >= 0; i--) {
        sheet.deleteRow(rows[i]);
      }
      addToDeletedSheet(ss, email, learnerId);
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, deleted: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (action === 'admin_access') {
      removeFromDeletedSheet(ss, email, learnerId);
      const rows = findMatchingRowsInHocVien(sheet, email, learnerId);
      const nextStatus = normalizeSheetStatus(data.accessStatus || 'active');
      const nextExpires = String(data.expiresAt || '');
      const nextMonths = Number(data.grantedMonths || 0);
      if (rows.length > 0) {
        const targetRow = rows[rows.length - 1];
        sheet.getRange(targetRow, 1, 1, 2).setValues([[data.timestamp || new Date().toISOString(), 'admin_access']]);
        sheet.getRange(targetRow, 17, 1, 3).setValues([[nextStatus, nextExpires, nextMonths]]);
      } else {
        const stageText = data.unlockedStage ? "'" + String(data.unlockedStage) : "'00A";
        sheet.appendRow([
          data.timestamp || new Date().toISOString(),
          'admin_access',
          data.fullName || '',
          email,
          data.dob ? "'" + String(data.dob) : '',
          data.currentBand || '',
          data.targetBand || '',
          learnerId,
          data.activeTopicId || '',
          data.activeTopicTitle || '',
          stageText,
          Boolean(data.quizPassed100),
          Number(data.completedEvalCount || 0),
          data.latestOverallBand != null ? data.latestOverallBand : '',
          data.stageSummary || '',
          data.source || 'trainers-for-writing-task-02',
          nextStatus,
          nextExpires,
          nextMonths
        ]);
      }
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, updated: true, accessStatus: nextStatus, expiresAt: nextExpires, grantedMonths: nextMonths }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (isDeletedInSheet(ss, email, learnerId)) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, deleted: true, blocked: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const stageText = data.unlockedStage ? "'" + String(data.unlockedStage) : "'00A";
    const rows = findMatchingRowsInHocVien(sheet, email, learnerId);
    const foundRow = rows.length > 0 ? rows[rows.length - 1] : -1;

    // Chi tai khoan dang ky moi hoan toan moi mac dinh pending; hoc vien san co mac dinh active
    let accessStatusVal = data.accessStatus
      ? normalizeSheetStatus(data.accessStatus)
      : (action === 'register' ? 'pending' : 'active');
    let expiresAtVal = String(data.expiresAt || '');
    let grantedMonthsVal = Number(data.grantedMonths || 0);

    if (foundRow > 0) {
      if (sheet.getLastColumn() >= 19) {
        const existingAccess = sheet.getRange(foundRow, 17, 1, 3).getValues()[0];
        accessStatusVal = normalizeSheetStatus(existingAccess[0]);
        expiresAtVal = String(existingAccess[1] || '');
        grantedMonthsVal = Number(existingAccess[2] || 0);
      } else {
        accessStatusVal = 'active';
      }
    }

    const row = [
      data.timestamp || new Date().toISOString(),
      action,
      data.fullName || '',
      email,
      data.dob ? "'" + String(data.dob) : '',
      data.currentBand || '',
      data.targetBand || '',
      learnerId,
      data.activeTopicId || '',
      data.activeTopicTitle || '',
      stageText,
      Boolean(data.quizPassed100),
      Number(data.completedEvalCount || 0),
      data.latestOverallBand != null ? data.latestOverallBand : '',
      data.stageSummary || '',
      data.source || 'trainers-for-writing-task-02',
      accessStatusVal,
      expiresAtVal,
      grantedMonthsVal
    ];

    if (foundRow > 0) {
      sheet.getRange(foundRow, 1, 1, HEADERS.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, updated: foundRow > 0, accessStatus: accessStatusVal }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const params = (e && e.parameter) || {};
  const action = params.action ? String(params.action) : '';
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (action === 'grant_months' || action === 'reduce_months' || action === 'set_expiry' || action === 'approve' || action === 'lock' || action === 'unlock' || action === 'delete' || action === 'delete_learner') {
    const email = String(params.email || '').trim().toLowerCase();
    const learnerId = String(params.learnerId || '').trim();
    const sheet = getOrInitSheet(ss);
    const rows = findMatchingRowsInHocVien(sheet, email, learnerId);

    if (action === 'delete' || action === 'delete_learner') {
      for (let i = rows.length - 1; i >= 0; i--) {
        sheet.deleteRow(rows[i]);
      }
      addToDeletedSheet(ss, email, learnerId);
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, deleted: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    removeFromDeletedSheet(ss, email, learnerId);
    const targetRow = rows.length > 0 ? rows[rows.length - 1] : -1;
    let curExp = '';
    let curMonths = 0;
    if (targetRow > 0 && sheet.getLastColumn() >= 19) {
      const existingAccess = sheet.getRange(targetRow, 17, 1, 3).getValues()[0];
      curExp = String(existingAccess[1] || '');
      curMonths = Number(existingAccess[2] || 0);
    }

    let nextStatus = 'active';
    let nextExp = curExp;
    let nextMonths = curMonths;

    if (action === 'lock') {
      nextStatus = 'locked';
    } else if (action === 'unlock') {
      // Khoi phuc quyen hoc & giu nguyen 100% expiresAt + grantedMonths cu
      const curMs = curExp ? new Date(curExp).getTime() : NaN;
      nextStatus = (!isNaN(curMs) && curMs <= Date.now()) ? 'expired' : 'active';
    } else if (action === 'approve') {
      nextStatus = 'active';
      const curMs = curExp ? new Date(curExp).getTime() : NaN;
      if (params.expiresAt) {
        nextExp = String(params.expiresAt);
        if (params.grantedMonths !== undefined && params.grantedMonths !== '') nextMonths = Number(params.grantedMonths) || 0;
      } else if (isNaN(curMs) || curMs <= Date.now()) {
        nextExp = addMonthsIso('', 1);
        nextMonths = curMonths + 1;
      }
    } else if (action === 'grant_months') {
      const addM = Math.max(1, Math.min(24, Math.floor(Number(params.months) || 1)));
      nextStatus = 'active';
      if (params.expiresAt) {
        nextExp = String(params.expiresAt);
        nextMonths = (params.grantedMonths !== undefined && params.grantedMonths !== '') ? Number(params.grantedMonths) : (curMonths + addM);
      } else {
        nextExp = addMonthsIso(curExp, addM);
        nextMonths = curMonths + addM;
      }
    } else if (action === 'reduce_months' || action === 'set_expiry') {
      nextExp = params.expiresAt ? String(params.expiresAt) : new Date().toISOString();
      const expMs = new Date(nextExp).getTime();
      nextStatus = (!isNaN(expMs) && expMs <= Date.now()) ? 'expired' : 'active';
      if (params.grantedMonths !== undefined && params.grantedMonths !== '') {
        nextMonths = Math.max(0, Number(params.grantedMonths) || 0);
      }
    }

    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, 2).setValues([[new Date().toISOString(), action]]);
      sheet.getRange(targetRow, 17, 1, 3).setValues([[nextStatus, nextExp, nextMonths]]);
    } else if (email || learnerId) {
      sheet.appendRow([
        new Date().toISOString(), action, '', email, '', '', '', learnerId,
        '', '', "'00A", false, 0, '', '', 'trainers-for-writing-task-02',
        nextStatus, nextExp, nextMonths
      ]);
    }

    return ContentService
      .createTextOutput(JSON.stringify({
        ok: true,
        updated: true,
        status: nextStatus,
        accessStatus: nextStatus,
        expiresAt: nextExp,
        grantedMonths: nextMonths
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action === 'check_access') {
    const email = String(params.email || '').trim().toLowerCase();
    const learnerId = String(params.learnerId || '').trim();
    if (isDeletedInSheet(ss, email, learnerId)) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, deleted: true, explicitDeleted: true, found: false }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    const sheet = getOrInitSheet(ss);
    const rows = findMatchingRowsInHocVien(sheet, email, learnerId);
    if (rows.length === 0) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, deleted: false, found: false }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    const targetRow = rows[rows.length - 1];
    const colCount = Math.min(sheet.getLastColumn(), HEADERS.length);
    const vals = sheet.getRange(targetRow, 1, 1, colCount).getValues()[0];
    const resolvedStatus = normalizeSheetStatus(colCount >= 17 ? vals[16] : '');
    return ContentService
      .createTextOutput(JSON.stringify({
        ok: true,
        deleted: false,
        found: true,
        status: resolvedStatus,
        accessStatus: resolvedStatus,
        expiresAt: (colCount >= 18 && vals[17]) ? String(vals[17]).trim() : '',
        grantedMonths: (colCount >= 19 && vals[18] !== '') ? Number(vals[18]) : 0
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (action !== 'list') {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, service: 'trainers-for-writing-task-02' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const deletedSets = getDeletedSets(ss);
  const deletedEmails = Object.keys(deletedSets.emails);
  const deletedIds = Object.keys(deletedSets.ids);

  const sheet = getOrInitSheet(ss);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, learners: [], deletedEmails: deletedEmails, deletedIds: deletedIds }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const colCount = Math.min(sheet.getLastColumn(), HEADERS.length);
  const values = sheet.getRange(2, 1, lastRow - 1, colCount).getValues();
  const byEmail = {};
  const list = [];

  for (let i = 0; i < values.length; i++) {
    const r = values[i];
    const obj = {};
    for (let c = 0; c < HEADERS.length; c++) {
      obj[HEADERS[c]] = c < colCount ? r[c] : '';
    }
    obj.accessStatus = normalizeSheetStatus(obj.accessStatus);
    const em = String(obj.email || '').trim().toLowerCase();
    const lid = String(obj.learnerId || '').trim();
    if (!em && !String(obj.fullName || '').trim()) continue;
    if ((em && deletedSets.emails[em]) || (lid && deletedSets.ids[lid])) continue;
    if (em) {
      byEmail[em] = obj;
    } else {
      list.push(obj);
    }
  }

  Object.keys(byEmail).forEach(function (em) {
    list.push(byEmail[em]);
  });

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, learners: list, deletedEmails: deletedEmails, deletedIds: deletedIds }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

function formatStageLabel(stage?: StageId): string {
  if (!stage || stage === '00A') return 'Nền tảng 01';
  if (stage === '00B') return 'Nền tảng 02';
  return `Giai đoạn ${stage}`;
}

function formatDateTimeVi(iso?: string): string {
  if (!iso) return 'Chưa rõ';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Chưa rõ';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function renderAccessBadge(learner: LearnerProfile) {
  const status = computeEffectiveAccessStatus(learner);
  const expDate = formatAccessDateDDMMYYYY(learner.expiresAt);

  if (status === 'active') {
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-900">
        {expDate ? `✓ Đang hoạt động • Hạn ${expDate}` : '✓ Đang hoạt động • Học viên sẵn có'}
      </span>
    );
  }
  if (status === 'expired') {
    return (
      <span className="inline-flex items-center rounded-full border border-violet-300 bg-violet-100 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-900">
        ⌛ Hết hạn {expDate || '—'} — Cần gia hạn
      </span>
    );
  }
  if (status === 'locked') {
    return (
      <span className="inline-flex items-center rounded-full border border-rose-300 bg-rose-100 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-900">
        🔒 Đã khóa (Locked)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
      ⏳ Chờ giáo viên xác nhận
    </span>
  );
}

export const OwnerPortal: React.FC<OwnerPortalProps> = ({
  owner,
  ownerToken,
  firebaseUser,
  topics,
  onConnectOwnerGoogle,
  onRefreshOwnerSession,
  onRequireOwnerReauth,
  onLogoutOwner,
  onTopicAdded,
  onBackToStudio,
}) => {
  const [serverLearners, setServerLearners] = useState<LearnerProfile[]>([]);
  const [sheetLearners, setSheetLearners] = useState<LearnerProfile[]>([]);
  const [cloudLearners, setCloudLearners] = useState<LearnerProfile[]>([]);
  const [serverDeleted, setServerDeleted] = useState<Array<{ id: string; email: string }>>([]);
  const [sheetDeleted, setSheetDeleted] = useState<{ ids: string[]; emails: string[] }>({
    ids: [],
    emails: [],
  });
  const [sheetStatus, setSheetStatus] = useState<{
    configured: boolean;
    needsScriptUpdate: boolean;
    fetchFailed?: boolean;
  }>({ configured: false, needsScriptUpdate: false, fetchFailed: false });
  const [loading, setLoading] = useState(true);
  const [connectingGoogle, setConnectingGoogle] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LearnerAccessStatus>('all');
  const [selectedLearnerId, setSelectedLearnerId] = useState<string | null>(null);
  const [adjustMode, setAdjustMode] = useState<'add' | 'reduce' | 'set'>('add');
  const [grantMonths, setGrantMonths] = useState<number>(3);
  const [customExpiryDate, setCustomExpiryDate] = useState<string>('');
  const [accessBusy, setAccessBusy] = useState(false);
  const [accessFeedback, setAccessFeedback] = useState('');
  const [pendingDeleteLearner, setPendingDeleteLearner] = useState<LearnerProfile | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [newPromptEn, setNewPromptEn] = useState('');
  const [addingTopic, setAddingTopic] = useState(false);
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [stageTopicId, setStageTopicId] = useState<string>('');
  const [stageOverrideTarget, setStageOverrideTarget] = useState<StageId>('00A');
  const [stageUpdating, setStageUpdating] = useState(false);
  const ownerTokenRef = useRef(ownerToken);
  ownerTokenRef.current = ownerToken;
  const healedSyncSigsRef = useRef<Set<string>>(new Set());

  const isOwnerGoogleConnected = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      firebaseUser.email?.trim().toLowerCase() === OWNER_FIREBASE_EMAIL
  );

  const isFirebaseSessionToken =
    ownerToken.startsWith('firebase-owner-') || isLocalOwnerToken(ownerToken);

  const getActiveFirebaseIdToken = async (forceRefresh = false): Promise<string | undefined> => {
    const fbUser = isOwnerGoogleConnected ? firebaseUser || auth.currentUser : null;
    if (!fbUser) return undefined;
    try {
      const idToken = await fbUser.getIdToken(forceRefresh);
      return idToken || undefined;
    } catch {
      return undefined;
    }
  };

  const ownerApiFetch = async (url: string, init: RequestInit = {}): Promise<Response> => {
    const buildHeaders = async (tokenOverride?: string, forceFbRefresh = false) => {
      const headers: Record<string, string> = {};
      if (init.headers) {
        new Headers(init.headers).forEach((val, key) => {
          headers[key] = val;
        });
      }
      const activeToken = tokenOverride ?? ownerTokenRef.current;
      if (
        activeToken &&
        !isLocalOwnerToken(activeToken) &&
        !activeToken.startsWith('firebase-owner-')
      ) {
        headers.Authorization = `Bearer ${activeToken}`;
      }
      const fbIdToken = await getActiveFirebaseIdToken(forceFbRefresh);
      if (fbIdToken) {
        headers['X-Firebase-Id-Token'] = fbIdToken;
      }
      return headers;
    };

    let res = await fetch(url, {
      ...init,
      headers: await buildHeaders(),
    });

    const refreshed = res.headers.get('X-Refreshed-Owner-Token');
    if (refreshed && refreshed !== ownerTokenRef.current) {
      ownerTokenRef.current = refreshed;
      onRefreshOwnerSession?.(refreshed, owner);
    }

    if (res.status === 401) {
      const freshFbToken = await getActiveFirebaseIdToken(true);
      if (freshFbToken) {
        try {
          const fbLoginRes = await fetch('/api/admin/firebase-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken: freshFbToken }),
          });
          if (fbLoginRes.ok) {
            const fbData = await parseJsonResponse<{
              token?: string;
              owner?: OwnerSessionInfo;
            }>(fbLoginRes);
            if (fbData.token && fbData.owner) {
              ownerTokenRef.current = fbData.token;
              onRefreshOwnerSession?.(fbData.token, fbData.owner);
              const retryHeaders = await buildHeaders(fbData.token, false);
              retryHeaders['X-Firebase-Id-Token'] = freshFbToken;
              res = await fetch(url, {
                ...init,
                headers: retryHeaders,
              });
              const retryRefreshed = res.headers.get('X-Refreshed-Owner-Token');
              if (retryRefreshed && retryRefreshed !== ownerTokenRef.current) {
                ownerTokenRef.current = retryRefreshed;
                onRefreshOwnerSession?.(retryRefreshed, fbData.owner);
              }
            }
          }
        } catch {
          // ignore refresh attempt error and fall through to 401 reauth
        }
      }

      if (res.status === 401) {
        onRequireOwnerReauth?.(
          'Phiên đăng nhập Chính chủ không hợp lệ hoặc đã hết hạn. Vui lòng xác nhận lại để tiếp tục thao tác.'
        );
      }
    }

    return res;
  };

  const learners = useMemo(() => {
    const deletedIds = new Set<string>([
      ...serverDeleted.map((d) => d.id).filter(Boolean),
      ...sheetDeleted.ids.filter(Boolean),
    ]);
    const deletedEmails = new Set<string>([
      ...serverDeleted.map((d) => d.email.trim().toLowerCase()).filter(Boolean),
      ...sheetDeleted.emails.map((e) => e.trim().toLowerCase()).filter(Boolean),
    ]);

    const byKey = new Map<string, LearnerProfile>();
    const addRecord = (item: LearnerProfile) => {
      if (!item.isDemo) {
        const em = item.email.trim().toLowerCase();
        if (
          deletedIds.has(item.id) ||
          (em && deletedEmails.has(em)) ||
          isLocallyDeleted(item.id, em)
        ) {
          return;
        }
      }
      const key = item.isDemo
        ? `demo:${item.id}`
        : item.email.trim().toLowerCase() || `id:${item.id}`;
      const existing = byKey.get(key);
      byKey.set(key, existing ? mergeLearnerProfiles(existing, item) : item);
    };

    serverLearners.forEach(addRecord);
    sheetLearners.forEach(addRecord);
    cloudLearners.forEach(addRecord);

    return Array.from(byKey.values()).sort(
      (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
    );
  }, [serverLearners, sheetLearners, cloudLearners, serverDeleted, sheetDeleted]);

  useEffect(() => {
    if (learners.length === 0) {
      setSelectedLearnerId(null);
      return;
    }
    if (!selectedLearnerId || !learners.some((l) => l.id === selectedLearnerId)) {
      setSelectedLearnerId(learners[0].id);
    }
  }, [learners, selectedLearnerId]);

  const fetchLearners = async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    setError('');

    const fbIdToken = await getActiveFirebaseIdToken();
    const sheetPromise = fetchLearnersFromSheet(ownerTokenRef.current, fbIdToken).catch(() => ({
      configured: false,
      needsScriptUpdate: false,
      fetchFailed: false,
      learners: [],
      deletedEmails: [] as string[],
      deletedIds: [] as string[],
    }));

    const localOrServerPromise = (async () => {
      if (isFirebaseSessionToken && !fbIdToken) {
        return {
          learners: getLocalAllLearners(),
          deletedLearners: [] as Array<{ id: string; email: string }>,
        };
      }
      try {
        const res = await ownerApiFetch(`/api/admin/learners?t=${Date.now()}`, {
          cache: 'no-store',
        });
        const data = await parseJsonResponse<{
          learners?: LearnerProfile[];
          deletedLearners?: Array<{ id: string; email: string }>;
          error?: string;
        }>(res);
        if (!res.ok || !data.learners) {
          throw new Error(data.error || 'Không thể tải danh sách học viên.');
        }
        return {
          learners: data.learners,
          deletedLearners: Array.isArray(data.deletedLearners) ? data.deletedLearners : [],
        };
      } catch (err) {
        if (isApiUnavailableError(err)) {
          return {
            learners: getLocalAllLearners(),
            deletedLearners: [] as Array<{ id: string; email: string }>,
          };
        }
        throw err;
      }
    })();

    try {
      const [sheetRes, localOrServerRes] = await Promise.all([
        sheetPromise,
        localOrServerPromise,
      ]);
      setSheetLearners(sheetRes.learners);
      setSheetDeleted({
        ids: sheetRes.deletedIds || [],
        emails: sheetRes.deletedEmails || [],
      });
      setSheetStatus({
        configured: sheetRes.configured,
        needsScriptUpdate: sheetRes.needsScriptUpdate,
        fetchFailed: sheetRes.fetchFailed,
      });
      setServerLearners(localOrServerRes.learners);
      setServerDeleted(localOrServerRes.deletedLearners);
    } catch (err) {
      const sheetRes = await sheetPromise;
      setSheetLearners(sheetRes.learners);
      setSheetDeleted({
        ids: sheetRes.deletedIds || [],
        emails: sheetRes.deletedEmails || [],
      });
      setSheetStatus({
        configured: sheetRes.configured,
        needsScriptUpdate: sheetRes.needsScriptUpdate,
        fetchFailed: sheetRes.fetchFailed,
      });
      if (!silent) {
        setError(err instanceof Error ? err.message : 'Lỗi tải dữ liệu quản trị.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchLearners(false);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        fetchLearners(true);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const intervalId = window.setInterval(() => {
      fetchLearners(true);
    }, 15000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerToken]);

  useEffect(() => {
    if (!isOwnerGoogleConnected) {
      setCloudLearners([]);
      return;
    }
    const unsub = subscribeAllFirestoreLearners(
      (list) => {
        setCloudLearners(list);
      },
      (err) => {
        console.warn('[OwnerPortal Firestore]', err);
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOwnerGoogleConnected]);

  useEffect(() => {
    if (learners.length === 0) return;
    if (!isOwnerGoogleConnected && !sheetStatus.configured) return;

    learners.forEach((merged) => {
      if (merged.isDemo) return;
      const emailLower = merged.email.trim().toLowerCase();
      const mergedWeight = getLearnerProgressWeight(merged);
      if (mergedWeight <= 0) return;

      if (isOwnerGoogleConnected) {
        const cloudMatch = cloudLearners.find(
          (c) => c.id === merged.id || (emailLower && c.email.trim().toLowerCase() === emailLower)
        );
        if (cloudMatch) {
          const cloudWeight = getLearnerProgressWeight(cloudMatch);
          if (
            mergedWeight > cloudWeight ||
            merged.activeTopicId !== cloudMatch.activeTopicId
          ) {
            const uid = cloudMatch.ownerUid || cloudMatch.id;
            const fbKey = `fb:${uid}:${mergedWeight}:${merged.activeTopicId}`;
            if (!healedSyncSigsRef.current.has(fbKey)) {
              healedSyncSigsRef.current.add(fbKey);
              void syncFirestoreLearnerProgressAsAdmin({
                ...merged,
                ownerUid: uid,
              }).catch((fbErr) => {
                console.warn('[OwnerPortal Cloud Heal]', fbErr);
              });
            }
          }
        }
      }

      if (sheetStatus.configured) {
        const sheetMatch = sheetLearners.find(
          (s) => s.id === merged.id || (emailLower && s.email.trim().toLowerCase() === emailLower)
        );
        if (sheetMatch && mergedWeight > getLearnerProgressWeight(sheetMatch)) {
          const sheetKey = `sheet:${emailLower || merged.id}:${mergedWeight}:${merged.activeTopicId}`;
          if (!healedSyncSigsRef.current.has(sheetKey)) {
            healedSyncSigsRef.current.add(sheetKey);
            void pushLearnerSummaryToSheet(merged, 'progress', topics).catch(() => {});
          }
        }
      }
    });
  }, [learners, cloudLearners, sheetLearners, isOwnerGoogleConnected, sheetStatus.configured, topics]);

  const filteredLearners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return learners.filter((l) => {
      const matchesSearch =
        !q || l.fullName.toLowerCase().includes(q) || l.email.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (statusFilter === 'all') return true;
      return computeEffectiveAccessStatus(l) === statusFilter;
    });
  }, [learners, search, statusFilter]);

  const selectedLearner = useMemo(
    () => learners.find((l) => l.id === selectedLearnerId) || null,
    [learners, selectedLearnerId]
  );

  const stats = useMemo(() => {
    let totalCount = 0;
    let pendingOrExpiredCount = 0;
    let lockedCount = 0;

    learners.forEach((l) => {
      if (l.isDemo) return;
      totalCount++;
      const eff = computeEffectiveAccessStatus(l);
      if (eff === 'pending' || eff === 'expired') {
        pendingOrExpiredCount++;
      } else if (eff === 'locked') {
        lockedCount++;
      }
    });

    return {
      totalCount,
      pendingOrExpiredCount,
      lockedCount,
    };
  }, [learners]);

  const applyUpdatedProfileLocally = (updated: LearnerProfile, allowForceReset = false) => {
    const emailLower = updated.email.trim().toLowerCase();
    localUpsertLearnerSnapshot(updated, { allowForceReset });
    const patchList = (prev: LearnerProfile[]) => {
      const idx = prev.findIndex(
        (l) => l.id === updated.id || l.email.trim().toLowerCase() === emailLower
      );
      if (idx >= 0) {
        return prev.map((l, i) => (i === idx ? { ...l, ...updated } : l));
      }
      return [updated, ...prev];
    };
    setServerLearners(patchList);
    setSheetLearners((prev) =>
      prev.some((l) => l.id === updated.id || l.email.trim().toLowerCase() === emailLower)
        ? patchList(prev)
        : prev
    );
    setCloudLearners((prev) =>
      prev.some((l) => l.id === updated.id || l.email.trim().toLowerCase() === emailLower)
        ? patchList(prev)
        : prev
    );
  };

  const resolveCloudUid = (target: LearnerProfile): string | undefined => {
    if (target.ownerUid) return target.ownerUid;
    const em = target.email.trim().toLowerCase();
    const match = cloudLearners.find(
      (c) => c.id === target.id || (em && c.email.trim().toLowerCase() === em)
    );
    return match?.ownerUid || match?.id;
  };

  useEffect(() => {
    if (!selectedLearner) {
      setCustomExpiryDate('');
      setStageTopicId('');
      setStageOverrideTarget('00A');
      return;
    }
    setStageTopicId(selectedLearner.activeTopicId || '');
    const existingDate = toLocalDateInputValue(selectedLearner.expiresAt);
    if (existingDate) {
      setCustomExpiryDate(existingDate);
    } else {
      const fallbackNext = new Date();
      fallbackNext.setMonth(fallbackNext.getMonth() + 1);
      setCustomExpiryDate(toLocalDateInputValue(fallbackNext.toISOString()));
    }
  }, [selectedLearner?.id, selectedLearner?.expiresAt, selectedLearner?.activeTopicId]);

  const inspectedTopicId = stageTopicId || selectedLearner?.activeTopicId || '';
  const inspectedStage =
    (inspectedTopicId && selectedLearner?.topicProgress?.[inspectedTopicId]?.unlockedStage) || '00A';

  useEffect(() => {
    setStageOverrideTarget(inspectedStage);
  }, [selectedLearner?.id, inspectedTopicId, inspectedStage]);

  const handleAccessControl = async (
    target: LearnerProfile,
    action: AdminAccessAction,
    monthsOrOptions?: number | AdminAccessMutationOptions
  ) => {
    if (target.isDemo) return;
    setError('');
    setAccessFeedback('');
    setAccessBusy(true);

    const options: AdminAccessMutationOptions =
      typeof monthsOrOptions === 'number' ? { months: monthsOrOptions } : monthsOrOptions || {};

    try {
      let updatedProfile: LearnerProfile | null = null;
      const cloudUid = resolveCloudUid(target);

      if (isOwnerGoogleConnected && cloudUid) {
        try {
          updatedProfile = await updateFirestoreLearnerAccess(
            { ...target, ownerUid: cloudUid },
            action,
            options
          );
        } catch (fbErr) {
          console.warn('[Firestore Admin Access]', fbErr);
        }
      }

      if (isFirebaseSessionToken && !isOwnerGoogleConnected) {
        const localUpdated = localUpdateLearnerAccess(target.id, action, options, target);
        updatedProfile = updatedProfile || localUpdated;
        if (updatedProfile) {
          await pushAdminAccessUpdateToSheet(updatedProfile, topics, action, options.months);
        }
      } else {
        try {
          const res = await ownerApiFetch(`/api/admin/learners/${encodeURIComponent(target.id)}/access`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              action,
              months: options.months,
              expiresAt: options.expiresAt,
              grantedMonths: options.grantedMonths,
              learnerSnapshot: target,
            }),
          });
          const data = await parseJsonResponse<{
            learner?: LearnerProfile;
            sheetSynced?: boolean;
            error?: string;
          }>(res);
          if (!res.ok || !data.learner) {
            throw new Error(data.error || 'Không thể cập nhật quyền truy cập học viên.');
          }
          updatedProfile = data.learner;
          if (!data.sheetSynced) {
            await pushAdminAccessUpdateToSheet(updatedProfile, topics, action, options.months);
          }
        } catch (err) {
          if (isApiUnavailableError(err)) {
            const localUpdated = localUpdateLearnerAccess(target.id, action, options, target);
            updatedProfile = updatedProfile || localUpdated;
            if (updatedProfile) {
              await pushAdminAccessUpdateToSheet(updatedProfile, topics, action, options.months);
            }
          } else {
            throw err;
          }
        }
      }

      if (updatedProfile) {
        applyUpdatedProfileLocally(updatedProfile);
        const expText = formatAccessDateDDMMYYYY(updatedProfile.expiresAt);
        if (action === 'lock') {
          setAccessFeedback(`Đã khóa tài khoản ${updatedProfile.fullName}.`);
        } else if (action === 'unlock') {
          setAccessFeedback(
            updatedProfile.accessStatus === 'expired'
              ? `Đã mở khóa tài khoản ${updatedProfile.fullName} (Trạng thái: Hết hạn ${expText || '—'} — cần gia hạn).`
              : `Đã mở khóa tài khoản ${updatedProfile.fullName} • Giữ nguyên bài làm & hạn${expText ? ` (${expText})` : ''}.`
          );
        } else if (action === 'approve') {
          setAccessFeedback(
            `Đã xác nhận duyệt học cho ${updatedProfile.fullName} (Hạn ${expText}).`
          );
        } else if (action === 'reduce_months') {
          setAccessFeedback(
            updatedProfile.accessStatus === 'expired'
              ? `Đã giảm ${options.months || 1} tháng của ${updatedProfile.fullName} • Tài khoản chuyển sang Hết hạn (Còn ${updatedProfile.grantedMonths || 0} tháng).`
              : `Đã giảm ${options.months || 1} tháng của ${updatedProfile.fullName} • Hạn mới ${expText} (Còn ${updatedProfile.grantedMonths || 0} tháng).`
          );
        } else if (action === 'set_expiry') {
          setAccessFeedback(
            updatedProfile.accessStatus === 'expired'
              ? `Đã cập nhật hạn ${expText || 'hôm nay'} cho ${updatedProfile.fullName} • Trạng thái: Hết hạn.`
              : `Đã cập nhật hạn mới (${expText}) cho ${updatedProfile.fullName}.`
          );
        } else {
          setAccessFeedback(
            `Đã cấp thêm ${options.months || 1} tháng cho ${updatedProfile.fullName} • Hạn mới ${expText} (Tổng đã cấp: ${updatedProfile.grantedMonths || 0} tháng).`
          );
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi cập nhật quyền truy cập.');
    } finally {
      setAccessBusy(false);
    }
  };

  const confirmDeleteLearner = async () => {
    const target = pendingDeleteLearner;
    if (!target || target.isDemo) {
      setPendingDeleteLearner(null);
      return;
    }

    const id = target.id;
    const emailLower = target.email.trim().toLowerCase();
    setDeletingBusy(true);
    setError('');
    setAccessFeedback('');

    try {
      localDeleteLearner(id, emailLower);

      const cloudUid = resolveCloudUid(target);
      if (isOwnerGoogleConnected && cloudUid) {
        try {
          await deleteFirestoreLearner(cloudUid);
        } catch (fbErr) {
          console.warn('[Firestore Delete]', fbErr);
        }
      }

      if (isFirebaseSessionToken && !isOwnerGoogleConnected) {
        await pushDeleteLearnerToSheet(id, emailLower);
      } else {
        try {
          const res = await ownerApiFetch(
            `/api/admin/learners/${encodeURIComponent(id)}?email=${encodeURIComponent(emailLower)}`,
            {
              method: 'DELETE',
            }
          );
          if (!res.ok) {
            const data = await parseJsonResponse<{ error?: string }>(res).catch(() => ({}));
            throw new Error((data as { error?: string }).error || 'Không thể xóa hồ sơ học viên.');
          }
        } catch (err) {
          if (isApiUnavailableError(err)) {
            await pushDeleteLearnerToSheet(id, emailLower);
          } else {
            throw err;
          }
        }
      }

      const removeFromList = (prev: LearnerProfile[]) =>
        prev.filter((l) => l.id !== id && (!emailLower || l.email.trim().toLowerCase() !== emailLower));

      setServerDeleted((prev) => [...prev, { id, email: emailLower }]);
      setSheetDeleted((prev) => ({
        ids: [...prev.ids, id],
        emails: emailLower ? [...prev.emails, emailLower] : prev.emails,
      }));
      setServerLearners(removeFromList);
      setSheetLearners(removeFromList);
      setCloudLearners(removeFromList);
      if (selectedLearnerId === id) {
        setSelectedLearnerId(null);
      }
      setAccessFeedback(`Đã xóa vĩnh viễn hồ sơ ${target.fullName} và đưa vào danh sách chặn DaXoa.`);
      setPendingDeleteLearner(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xóa hồ sơ học viên.');
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleResetStage = async (id: string, targetStage: StageId) => {
    const target = learners.find((l) => l.id === id);
    const topicId = stageTopicId || target?.activeTopicId;
    setError('');
    setAccessFeedback('');
    setStageUpdating(true);
    try {
      let updatedLearnerResult: LearnerProfile | null = null;
      let sheetAlreadySynced = false;
      const cloudUid = target ? resolveCloudUid(target) : undefined;

      if (isOwnerGoogleConnected && target && cloudUid) {
        try {
          const updatedCloud = await resetFirestoreLearnerStage(
            { ...target, ownerUid: cloudUid },
            targetStage,
            topicId,
            topics
          );
          updatedLearnerResult = updatedCloud;
          applyUpdatedProfileLocally(updatedCloud, true);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Không thể cập nhật tiến độ trên Firestore.');
        }
      }
      if (isFirebaseSessionToken && !isOwnerGoogleConnected) {
        const updated = localResetLearnerStage(id, targetStage, topicId, target, topics);
        if (updated) {
          updatedLearnerResult = updated;
          applyUpdatedProfileLocally(updated, true);
          await pushLearnerSummaryToSheet(updated, 'progress', topics);
          sheetAlreadySynced = true;
          setAccessFeedback(
            `Đã cập nhật & giữ đúng tiến độ của ${target?.fullName || 'học viên'} sang ${formatStageLabel(targetStage)}.`
          );
        }
        return;
      }
      try {
        const res = await ownerApiFetch(`/api/admin/learners/${id}/reset-stage`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            targetStage,
            topicId,
            learnerSnapshot: target,
          }),
        });
        const data = await parseJsonResponse<{
          learner?: LearnerProfile;
          sheetSynced?: boolean;
          error?: string;
        }>(res);
        if (!res.ok) {
          setError(data.error || 'Không thể cập nhật tiến độ học viên.');
          return;
        }
        if (data.learner) {
          const preserved =
            cloudUid && !data.learner.ownerUid
              ? { ...data.learner, ownerUid: cloudUid }
              : data.learner;
          updatedLearnerResult = preserved;
          applyUpdatedProfileLocally(preserved, true);
        }
        sheetAlreadySynced = Boolean(data.sheetSynced);
        if (!sheetAlreadySynced && updatedLearnerResult) {
          await pushLearnerSummaryToSheet(updatedLearnerResult, 'progress', topics);
        }
        setAccessFeedback(
          `Đã cập nhật & giữ đúng tiến độ của ${target?.fullName || 'học viên'} sang ${formatStageLabel(targetStage)}.`
        );
      } catch (err) {
        if (isApiUnavailableError(err)) {
          const updated = localResetLearnerStage(id, targetStage, topicId, target, topics);
          if (updated) {
            updatedLearnerResult = updated;
            applyUpdatedProfileLocally(updated, true);
            await pushLearnerSummaryToSheet(updated, 'progress', topics);
            setAccessFeedback(
              `Đã cập nhật & giữ đúng tiến độ của ${target?.fullName || 'học viên'} sang ${formatStageLabel(targetStage)}.`
            );
          }
        } else {
          setError(err instanceof Error ? err.message : 'Không thể cập nhật tiến độ học viên.');
        }
      }
    } finally {
      setStageUpdating(false);
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPromptEn.trim().length < 20) return;
    setError('');
    setAddingTopic(true);
    try {
      const data = await runAiJob<{ topic?: IELTSTopic; error?: string }>(
        '/api/ai/generate-topic',
        { promptEn: newPromptEn.trim() },
        'Không thể tạo đề bài mới bằng Gemini AI.'
      );
      if (!data.topic) {
        throw new Error(data.error || 'Không thể tạo đề bài mới bằng Gemini AI.');
      }
      onTopicAdded(data.topic);
      setNewPromptEn('');
    } catch (err) {
      setError(
        isApiUnavailableError(err)
          ? 'Tính năng tạo đề bài tự động bằng Gemini AI cần kết nối máy chủ API đang hoạt động.'
          : err instanceof Error
            ? err.message
            : 'Không thể tạo đề bài mới.'
      );
    } finally {
      setAddingTopic(false);
    }
  };

  const inspectedTopicKey = stageTopicId || selectedLearner?.activeTopicId || '';
  const activeTopicProg = selectedLearner && inspectedTopicKey
    ? selectedLearner.topicProgress[inspectedTopicKey]
    : undefined;

  const evalEntries = useMemo(() => {
    if (!activeTopicProg) return [];
    const order: WritingStageId[] = ['01', '02', '03', '04', '05', '06'];
    return order
      .map((s) => activeTopicProg.evaluations[s])
      .filter((ev): ev is StageEvaluation => Boolean(ev));
  }, [activeTopicProg]);

  return (
    <div className="mx-auto max-w-[1340px] space-y-6 px-4 py-8 sm:px-6 animate-fade-slide-up">
      {/* Admin Top Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Cổng Quản Trị Chính Chủ</span>
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Bảng Điều Khiển Giáo Viên/Người Sở Hữu — {owner.fullName}
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Email định danh: {owner.email} · Quản lý hồ sơ học viên, bài nộp 01–08 &amp; kho đề PEEL
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchLearners(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Làm mới dữ liệu</span>
          </button>
          <button
            type="button"
            onClick={onBackToStudio}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Xem giao diện học viên
          </button>
          <button
            type="button"
            onClick={onLogoutOwner}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-rose-800 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Đăng xuất Chính chủ</span>
          </button>
        </div>
      </div>

      {/* Unified 2-Way Sync Status Strip */}
      {sheetStatus.needsScriptUpdate ? (
        <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50/95 px-5 py-4 text-sm font-medium text-amber-950">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="space-y-1">
                <div>
                  <strong className="font-extrabold">
                    Apps Script hiện tại chỉ đang chạy bản cũ (chưa trả về danh sách học viên):
                  </strong>{' '}
                  Vì vậy học viên đăng nhập ở trình duyệt hoặc máy tính khác chưa tự đổ về bảng Chính chủ.
                </div>
                <div className="text-xs font-semibold text-amber-900">
                  Cách xử lý (1 phút, không cần đổi Secret URL): Bấm <strong>Xem mã</strong> ở bên phải → sao chép toàn bộ dán đè vào{' '}
                  <span className="font-mono">Code.gs</span> trong Apps Script và nhấn <strong>Lưu (Ctrl+S)</strong> →{' '}
                  <strong>Triển khai → Quản lý triển khai → Chỉnh sửa → Phiên bản mới → Triển khai</strong>.
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowScriptCode((v) => !v)}
                className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                <span>{showScriptCode ? 'Ẩn mã' : 'Xem mã'}</span>
                {showScriptCode ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {showScriptCode && (
            <pre className="max-h-72 overflow-auto rounded-xl border border-amber-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-amber-100">
              {APPS_SCRIPT_2WAY_CODE}
            </pre>
          )}
        </div>
      ) : sheetStatus.fetchFailed ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 px-5 py-3.5 text-sm font-medium text-amber-950">
          <div className="flex items-start gap-2.5">
            <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong className="font-extrabold">Trình duyệt đang chặn đọc trực tiếp từ Google Sheet (Brave Shields / CORS):</strong> Hãy tắt biểu tượng Khiên Brave (Shields) cho trang web này hoặc đăng nhập Chính chủ trên link máy chủ chính để luôn đồng bộ đầy đủ.
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 px-5 py-3.5 text-sm font-semibold text-teal-950">
          <div className="flex flex-wrap items-center gap-3">
            {sheetStatus.configured && (
              <span className="inline-flex items-center gap-2 text-emerald-900">
                <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                <span>
                  Đồng bộ 2 chiều Google Sheet: <strong>{sheetLearners.length}</strong> học viên từ xa
                </span>
              </span>
            )}
            {isOwnerGoogleConnected && (
              <span className="inline-flex items-center gap-2 text-teal-900">
                <CheckCircle2 className="h-4 w-4 text-teal-700" />
                <span>
                  Đám mây Firestore: <strong>{cloudLearners.length}</strong> hồ sơ ({firebaseUser?.email})
                </span>
              </span>
            )}
            {!sheetStatus.configured && !isOwnerGoogleConnected && (
              <span className="text-slate-700">
                Đang hiển thị hồ sơ học viên đã đăng ký từ máy chủ &amp; bộ nhớ cục bộ.
              </span>
            )}
          </div>

          {!isOwnerGoogleConnected && (
            <button
              type="button"
              disabled={connectingGoogle}
              onClick={async () => {
                setError('');
                setConnectingGoogle(true);
                try {
                  await onConnectOwnerGoogle();
                } catch (err) {
                  setError(
                    err instanceof Error ? err.message : 'Không thể kết nối Google Chính chủ.'
                  );
                } finally {
                  setConnectingGoogle(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-white px-3.5 py-2 text-xs font-bold text-teal-900 shadow-xs hover:bg-teal-100 disabled:opacity-60 cursor-pointer shrink-0"
            >
              <Cloud className="h-3.5 w-3.5 text-teal-700" />
              <span>{connectingGoogle ? 'Đang kết nối...' : 'Kết nối thêm Đám mây'}</span>
            </button>
          )}
        </div>
      )}

      {/* KPI Strip: 3 Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          [
            'Tổng học viên',
            String(stats.totalCount),
            'border-teal-200 bg-teal-50/70 text-teal-900',
          ],
          [
            'Chờ duyệt / Hết hạn',
            String(stats.pendingOrExpiredCount),
            'border-amber-300 bg-amber-50/80 text-amber-900',
          ],
          [
            'Đang khóa',
            String(stats.lockedCount),
            'border-rose-300 bg-rose-50/75 text-rose-900',
          ],
        ].map(([label, val, classes]) => (
          <div key={label} className={`rounded-3xl border p-5 shadow-xs ${classes}`}>
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              {label}
            </div>
            <div className="mt-2 font-mono tabular-nums text-3xl font-extrabold">{val}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-300 bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-900">
          {error}
        </div>
      )}

      {accessFeedback && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900">
          {accessFeedback}
        </div>
      )}

      {/* Main Split: Learner Directory + Detail Inspector */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              Danh sách Học viên ({filteredLearners.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm tên hoặc Gmail..."
                  className="w-44 rounded-xl border border-teal-200 bg-[#FFFDF9] pl-9 pr-3 py-2 text-xs sm:text-sm font-medium text-slate-900 outline-none focus:border-teal-600"
                />
              </div>
              <select
                aria-label="Lọc theo trạng thái học viên"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | LearnerAccessStatus)
                }
                className="rounded-xl border border-violet-200 bg-[#FFFDF9] px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 outline-none focus:border-violet-600 cursor-pointer"
              >
                <option value="all">Tất cả</option>
                <option value="active">Đang hoạt động</option>
                <option value="pending">Chờ xác nhận</option>
                <option value="expired">Hết hạn</option>
                <option value="locked">Đã khóa</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm font-medium text-slate-600">
              Đang tải hồ sơ học viên...
            </div>
          ) : filteredLearners.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-10 text-center text-sm font-medium text-slate-500">
              Không có học viên nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
              {filteredLearners.map((item) => {
                const prog = item.topicProgress[item.activeTopicId];
                const isSelected = item.id === selectedLearnerId;
                const evalCount = (['01', '02', '03', '04', '05', '06'] as WritingStageId[]).filter(
                  (st) => Boolean(prog?.evaluations?.[st])
                ).length;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50/80'
                        : 'border-teal-200 bg-[#FFFDF9] hover:bg-teal-50/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedLearnerId(item.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-base font-extrabold text-slate-900">
                          {item.fullName}
                        </span>
                        {item.isDemo ? (
                          <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-800">
                            Demo
                          </span>
                        ) : (
                          renderAccessBadge(item)
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-sm font-medium text-slate-700">
                        {item.email}
                        {item.dob ? ` · Sinh ${item.dob}` : ''}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-teal-800">
                        <span>
                          {formatStageLabel(prog?.unlockedStage)} · Quiz 00B:{' '}
                          {prog?.stage00B?.quizPassed100 ? 'Đạt' : 'Chưa'} · {evalCount}/6 bài
                        </span>
                        <span className="font-mono tabular-nums text-violet-800">
                          Band {(item.currentBand ?? 6.0).toFixed(1)} → {item.targetBand.toFixed(1)}
                        </span>
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <Clock className="h-3 w-3" />
                        <span>Hoạt động: {formatDateTimeVi(item.lastActiveAt)}</span>
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedLearnerId(item.id)}
                        className="rounded-xl border border-violet-200 bg-white p-2.5 text-violet-700 hover:bg-violet-100 cursor-pointer"
                        title="Xem chi tiết tiến độ"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {!item.isDemo && (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteLearner(item)}
                          className="rounded-xl border border-rose-200 bg-white p-2.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
                          title="Xóa vĩnh viễn"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Learner Inspector */}
        <div className="space-y-4 rounded-3xl border border-violet-200 bg-white/95 p-6 shadow-xs lg:col-span-6">
          {!selectedLearner ? (
            <div className="py-14 text-center text-sm font-medium text-slate-600">
              Chọn một học viên bên trái để xem chi tiết tiến độ và bài chấm IELTS.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Chi tiết: {selectedLearner.fullName}
                    </h3>
                    {selectedLearner.isDemo ? (
                      <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-amber-800">
                        Tài khoản Demo
                      </span>
                    ) : (
                      renderAccessBadge(selectedLearner)
                    )}
                  </div>
                  <div className="mt-1 text-sm font-medium text-slate-700">
                    Đề hiện tại:{' '}
                    {topics.find((t) => t.id === selectedLearner.activeTopicId)?.titleVi ||
                      selectedLearner.activeTopicId}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
                    <span>Đăng ký: {formatDateTimeVi(selectedLearner.createdAt)}</span>
                    <span>·</span>
                    <span>Hoạt động gần nhất: {formatDateTimeVi(selectedLearner.lastActiveAt)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(() => {
                    const visibleForLearner = getTopicsVisibleForLearner(
                      topics,
                      selectedLearner.targetBand
                    );
                    const startedTopicIds = Object.keys(selectedLearner.topicProgress || {});
                    const topicOptions = [
                      ...visibleForLearner,
                      ...topics.filter(
                        (t) =>
                          startedTopicIds.includes(t.id) &&
                          !visibleForLearner.some((v) => v.id === t.id)
                      ),
                    ];
                    return (
                      <select
                        aria-label="Chọn bài học để xem và cập nhật giai đoạn"
                        value={inspectedTopicId}
                        onChange={(e) => setStageTopicId(e.target.value)}
                        disabled={stageUpdating}
                        className="max-w-[210px] truncate rounded-xl border border-violet-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800 outline-none focus:border-violet-600 disabled:opacity-60"
                      >
                        {topicOptions.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.questionTypeVi} · {t.titleVi}
                          </option>
                        ))}
                      </select>
                    );
                  })()}
                  <select
                    aria-label="Chọn giai đoạn mở khóa cho học viên"
                    value={stageOverrideTarget}
                    onChange={(e) => setStageOverrideTarget(e.target.value as StageId)}
                    disabled={stageUpdating}
                    className="rounded-xl border border-teal-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800 outline-none focus:border-teal-600 disabled:opacity-60"
                  >
                    {STAGE_CONTROL_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={stageUpdating}
                    onClick={() => handleResetStage(selectedLearner.id, stageOverrideTarget)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-400 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-900 hover:bg-teal-100 cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Cập nhật giai đoạn</span>
                  </button>
                  <button
                    type="button"
                    disabled={stageUpdating}
                    onClick={() => handleResetStage(selectedLearner.id, '00A')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer disabled:opacity-60"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Đặt lại 00A</span>
                  </button>
                </div>
              </div>

              {/* Quyền Quản Trị Giáo Viên */}
              {(() => {
                const effStatus = computeEffectiveAccessStatus(selectedLearner);
                const isExpired = effStatus === 'expired';
                const isDemoAccount = Boolean(selectedLearner.isDemo);

                return (
                  <div className="rounded-2xl border-2 border-violet-200 bg-gradient-to-br from-violet-50/70 via-white to-teal-50/70 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-violet-700" />
                        <span className="text-sm font-extrabold text-slate-900">
                          Quyền Quản Trị Giáo Viên
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                        {!isDemoAccount && (selectedLearner.grantedMonths || 0) > 0 && (
                          <span className="font-mono tabular-nums text-teal-800">
                            Đã cấp: {selectedLearner.grantedMonths} tháng
                          </span>
                        )}
                        {isDemoAccount && (
                          <span className="text-[11px] font-semibold text-amber-800">
                            Hồ sơ Demo luôn mở để dùng thử
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Hàng 1: Điều chỉnh thời hạn (Tăng / Giảm / Đặt hạn tùy chỉnh) */}
                    {(() => {
                      const futureExpMs = selectedLearner.expiresAt
                        ? new Date(selectedLearner.expiresAt).getTime()
                        : NaN;
                      const hasFutureExpiry = !Number.isNaN(futureExpMs) && futureExpMs > Date.now();
                      const canReduceDuration = Boolean(
                        hasFutureExpiry || (selectedLearner.grantedMonths || 0) > 0
                      );

                      const parsedCustomIso = (() => {
                        if (!customExpiryDate || !/^\d{4}-\d{2}-\d{2}$/.test(customExpiryDate)) {
                          return '';
                        }
                        const [yy, mm, dd] = customExpiryDate.split('-').map(Number);
                        return new Date(yy, mm - 1, dd, 23, 59, 59, 999).toISOString();
                      })();

                      const previewResult =
                        adjustMode === 'add'
                          ? applyAdminAccessAction(selectedLearner, 'grant_months', {
                              months: grantMonths,
                            })
                          : adjustMode === 'reduce'
                            ? applyAdminAccessAction(selectedLearner, 'reduce_months', {
                                months: grantMonths,
                              })
                            : parsedCustomIso
                              ? applyAdminAccessAction(selectedLearner, 'set_expiry', {
                                  expiresAt: parsedCustomIso,
                                })
                              : null;

                      const previewDateText = previewResult
                        ? formatAccessDateDDMMYYYY(previewResult.expiresAt)
                        : '';

                      return (
                        <div className="space-y-2.5 rounded-xl border border-teal-200 bg-white p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-800">
                              Điều chỉnh thời hạn học:
                            </span>
                            <div
                              role="group"
                              aria-label="Chế độ điều chỉnh thời hạn"
                              className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-extrabold"
                            >
                              <button
                                type="button"
                                disabled={isDemoAccount || accessBusy}
                                onClick={() => setAdjustMode('add')}
                                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                                  adjustMode === 'add'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                + Tăng hạn
                              </button>
                              <button
                                type="button"
                                disabled={isDemoAccount || accessBusy}
                                onClick={() => setAdjustMode('reduce')}
                                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                                  adjustMode === 'reduce'
                                    ? 'bg-amber-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                − Giảm hạn
                              </button>
                              <button
                                type="button"
                                disabled={isDemoAccount || accessBusy}
                                onClick={() => setAdjustMode('set')}
                                className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                                  adjustMode === 'set'
                                    ? 'bg-violet-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                Đặt ngày
                              </button>
                            </div>
                          </div>

                          {adjustMode === 'set' ? (
                            <div className="flex flex-wrap items-center justify-between gap-2.5">
                              <div className="flex items-center gap-2">
                                <label
                                  htmlFor="custom-expiry-date"
                                  className="text-xs font-bold text-slate-700 whitespace-nowrap"
                                >
                                  Hạn mới:
                                </label>
                                <input
                                  id="custom-expiry-date"
                                  type="date"
                                  disabled={isDemoAccount || accessBusy}
                                  value={customExpiryDate}
                                  onChange={(e) => setCustomExpiryDate(e.target.value)}
                                  className="rounded-lg border border-violet-200 bg-[#FFFDF9] px-2.5 py-1.5 text-xs font-extrabold text-violet-950 outline-none focus:border-violet-600 disabled:opacity-50 cursor-pointer"
                                />
                              </div>

                              <button
                                type="button"
                                disabled={isDemoAccount || accessBusy || !parsedCustomIso}
                                onClick={() =>
                                  void handleAccessControl(selectedLearner, 'set_expiry', {
                                    expiresAt: parsedCustomIso,
                                  })
                                }
                                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:from-violet-700 hover:to-indigo-700 disabled:opacity-50 cursor-pointer"
                              >
                                <span>✓ Lưu ngày hết hạn</span>
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-between gap-2.5">
                              <div className="flex items-center gap-2">
                                <label
                                  htmlFor="grant-months-select"
                                  className="text-xs font-bold text-slate-700 whitespace-nowrap"
                                >
                                  {adjustMode === 'add' ? 'Cộng thêm:' : 'Giảm bớt:'}
                                </label>
                                <select
                                  id="grant-months-select"
                                  disabled={isDemoAccount || accessBusy}
                                  value={grantMonths}
                                  onChange={(e) => setGrantMonths(Number(e.target.value))}
                                  className={`rounded-lg border bg-[#FFFDF9] px-2.5 py-1.5 text-xs font-extrabold outline-none disabled:opacity-50 cursor-pointer ${
                                    adjustMode === 'reduce'
                                      ? 'border-amber-300 text-amber-950 focus:border-amber-600'
                                      : 'border-teal-200 text-teal-900 focus:border-teal-600'
                                  }`}
                                >
                                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                                    <option key={m} value={m}>
                                      {adjustMode === 'add' ? `+ ${m} tháng` : `− ${m} tháng`}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {adjustMode === 'add' ? (
                                <button
                                  type="button"
                                  disabled={isDemoAccount || accessBusy}
                                  onClick={() =>
                                    void handleAccessControl(
                                      selectedLearner,
                                      'grant_months',
                                      grantMonths
                                    )
                                  }
                                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 cursor-pointer"
                                >
                                  <span>
                                    {isExpired
                                      ? `↻ Gia hạn +${grantMonths} tháng`
                                      : `✦ Cộng thêm ${grantMonths} tháng`}
                                  </span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={
                                    isDemoAccount || accessBusy || !canReduceDuration
                                  }
                                  onClick={() =>
                                    void handleAccessControl(
                                      selectedLearner,
                                      'reduce_months',
                                      grantMonths
                                    )
                                  }
                                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:from-amber-700 hover:to-orange-700 disabled:opacity-50 cursor-pointer"
                                >
                                  <span>− Giảm {grantMonths} tháng</span>
                                </button>
                              )}
                            </div>
                          )}

                          {!isDemoAccount && previewResult && (
                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] font-semibold">
                              {adjustMode === 'reduce' && !canReduceDuration ? (
                                <span className="text-amber-800">
                                  Học viên hiện chưa có thời hạn nào để giảm. Hãy chọn «+ Tăng hạn» hoặc «Đặt ngày».
                                </span>
                              ) : (
                                <span
                                  className={
                                    previewResult.accessStatus === 'expired'
                                      ? 'text-rose-800'
                                      : 'text-teal-900'
                                  }
                                >
                                  Dự kiến sau lưu: Hạn <strong>{previewDateText || '—'}</strong> ·{' '}
                                  {previewResult.accessStatus === 'expired'
                                    ? 'Chuyển sang Hết hạn'
                                    : previewResult.accessStatus === 'locked'
                                      ? `Giữ trạng thái Khóa (${previewResult.grantedMonths} tháng)`
                                      : `Đang hoạt động (${previewResult.grantedMonths} tháng)`}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Hàng 2: 3 nút hành động nhanh */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <button
                        type="button"
                        disabled={isDemoAccount || accessBusy}
                        onClick={() => void handleAccessControl(selectedLearner, 'approve')}
                        className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                      >
                        ✓ Xác nhận duyệt học (Mặc định +1 tháng)
                      </button>
                      {effStatus === 'locked' ? (
                        <button
                          type="button"
                          disabled={isDemoAccount || accessBusy}
                          onClick={() => void handleAccessControl(selectedLearner, 'unlock')}
                          className="inline-flex items-center justify-center rounded-xl bg-sky-700 px-3 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-sky-800 disabled:opacity-50 cursor-pointer"
                        >
                          🔓 Mở khóa tài khoản
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isDemoAccount || accessBusy}
                          onClick={() => void handleAccessControl(selectedLearner, 'lock')}
                          className="inline-flex items-center justify-center rounded-xl bg-amber-600 px-3 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
                        >
                          🔒 Khóa tài khoản
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isDemoAccount || accessBusy}
                        onClick={() => setPendingDeleteLearner(selectedLearner)}
                        className="inline-flex items-center justify-center rounded-xl bg-rose-700 px-3 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-rose-800 disabled:opacity-50 cursor-pointer"
                      >
                        🗑 Xóa vĩnh viễn
                      </button>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-2xl border border-teal-200 bg-teal-50 p-3.5">
                  <div className="text-xs font-bold text-slate-600">Giai đoạn mở khóa</div>
                  <div className="mt-1 font-mono text-lg font-extrabold text-teal-800">
                    {formatStageLabel(activeTopicProg?.unlockedStage)}
                  </div>
                </div>
                <div className="rounded-2xl border border-violet-200 bg-violet-50 p-3.5">
                  <div className="text-xs font-bold text-slate-600">Quiz Từ vựng 100%</div>
                  <div className="mt-1 text-base font-extrabold text-violet-800">
                    {activeTopicProg?.stage00B.quizPassed100 ? 'Đã đạt ✓' : 'Chưa đạt'}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-[#FFFDF9] p-3.5">
                  <div className="text-xs font-bold text-slate-600">Số bài đã chấm</div>
                  <div className="mt-1 font-mono text-lg font-extrabold text-slate-900">
                    {evalEntries.length}/6 bước
                  </div>
                </div>
              </div>

              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {evalEntries.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-violet-200 p-6 text-center text-sm font-medium text-slate-600">
                    Học viên này chưa nộp bài viết ở Giai đoạn 01–06.
                  </div>
                ) : (
                  evalEntries.map((ev) => (
                    <div
                      key={ev.stageId}
                      className="rounded-2xl border border-teal-200 bg-[#FFFDF9] p-4 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-extrabold text-teal-800">
                          Giai đoạn {ev.stageId} · Overall {ev.scores.overallBand.toFixed(1)}
                        </span>
                        <span className="font-mono tabular-nums text-xs font-bold text-slate-700">
                          TR {ev.scores.tr.toFixed(1)} / CC {ev.scores.cc.toFixed(1)} / LR{' '}
                          {ev.scores.lr.toFixed(1)} / GRA {ev.scores.gra.toFixed(1)}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 font-medium leading-relaxed text-slate-800">
                        {ev.learnerText}
                      </p>
                      <p className="mt-2 text-xs font-bold text-indigo-950">
                        Nhận xét: {ev.summaryVi}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Topic to Studio Library */}
      <form
        onSubmit={handleAddTopic}
        className="rounded-3xl border border-teal-200 bg-white/95 p-6 shadow-xs sm:p-7"
      >
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-800">
          <Plus className="h-4 w-4" />
          <span>Mở rộng Kho đề Giảng dạy</span>
        </div>
        <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
          Thêm đề bài IELTS Writing Task 2 mới cho học viên luyện tập
        </h3>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={newPromptEn}
            onChange={(e) => setNewPromptEn(e.target.value)}
            placeholder="Nhập đề bài IELTS Writing Task 2 bằng tiếng Anh..."
            className="flex-1 rounded-2xl border border-teal-200 bg-[#FFFDF9] px-4 py-3 text-[15px] font-medium text-slate-900 outline-none focus:border-teal-600"
          />
          <button
            type="submit"
            disabled={addingTopic}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>{addingTopic ? 'Đang tạo bộ PEEL...' : 'Tạo & Lưu vào Kho đề'}</span>
          </button>
        </div>
      </form>

      {/* Permanent Delete Confirmation Modal */}
      {pendingDeleteLearner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-learner-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-rose-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3
                  id="delete-learner-dialog-title"
                  className="text-lg font-extrabold text-slate-900"
                >
                  Xác nhận xóa vĩnh viễn học viên?
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {pendingDeleteLearner.fullName} ({pendingDeleteLearner.email})
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-3.5 text-xs font-semibold leading-relaxed text-rose-950">
              Thao tác này sẽ xóa toàn bộ dòng học viên trên Google Sheet (đồng thời ghi vào tab chặn{' '}
              <span className="font-mono font-bold">DaXoa</span> để chống ghi đè ngược), xóa khỏi danh sách web và tự động ngắt phiên đăng nhập của học viên đó trong vòng 10 giây.
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setPendingDeleteLearner(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => void confirmDeleteLearner()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-800 disabled:opacity-60 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{deletingBusy ? 'Đang xóa vĩnh viễn...' : '🗑 Xóa vĩnh viễn'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
