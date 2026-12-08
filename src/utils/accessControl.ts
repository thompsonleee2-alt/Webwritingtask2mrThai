import type { AdminAccessAction, LearnerAccessStatus, LearnerProfile } from '../types';

export function computeEffectiveAccessStatus(
  learner: Pick<LearnerProfile, 'isDemo' | 'accessStatus' | 'expiresAt'>,
  nowMs: number = Date.now()
): LearnerAccessStatus {
  if (learner.isDemo) {
    return 'active';
  }
  const raw = String(learner.accessStatus || '').trim().toLowerCase();
  // Bảo toàn 100% học viên đang học sẵn (trống / 'approved' -> mặc định 'active')
  if (!raw || raw === 'approved') {
    return 'active';
  }
  if (raw === 'locked') {
    return 'locked';
  }
  if (raw === 'expired') {
    return 'expired';
  }
  if (raw === 'active') {
    if (learner.expiresAt) {
      const expMs = new Date(learner.expiresAt).getTime();
      if (!Number.isNaN(expMs) && expMs <= nowMs) {
        return 'expired';
      }
    }
    return 'active';
  }
  return 'pending';
}

export function addMonthsToAccessExpiry(
  currentExpiresAt: string | undefined,
  monthsToAdd: number,
  nowMs: number = Date.now()
): string {
  const safeMonths = Math.max(1, Math.min(24, Math.floor(Number(monthsToAdd) || 1)));
  const currentExpMs = currentExpiresAt ? new Date(currentExpiresAt).getTime() : NaN;
  const baseDate =
    !Number.isNaN(currentExpMs) && currentExpMs > nowMs
      ? new Date(currentExpMs)
      : new Date(nowMs);

  const dayOfMonth = baseDate.getDate();
  const next = new Date(baseDate.getTime());
  next.setMonth(next.getMonth() + safeMonths);
  // Handle month-end overflow (e.g. Jan 31 + 1 month -> Feb 28/29)
  if (next.getDate() < dayOfMonth) {
    next.setDate(0);
  }
  return next.toISOString();
}

export function subtractMonthsFromAccessExpiry(
  currentExpiresAt: string | undefined,
  monthsToSubtract: number,
  nowMs: number = Date.now()
): string {
  const safeMonths = Math.max(1, Math.min(24, Math.floor(Number(monthsToSubtract) || 1)));
  const currentExpMs = currentExpiresAt ? new Date(currentExpiresAt).getTime() : NaN;
  if (Number.isNaN(currentExpMs) || currentExpMs <= nowMs) {
    return new Date(nowMs).toISOString();
  }

  const baseDate = new Date(currentExpMs);
  const dayOfMonth = baseDate.getDate();
  const next = new Date(baseDate.getTime());
  next.setMonth(next.getMonth() - safeMonths);
  if (next.getDate() < dayOfMonth) {
    next.setDate(0);
  }
  if (next.getTime() <= nowMs) {
    return new Date(nowMs).toISOString();
  }
  return next.toISOString();
}

export interface AdminAccessMutationOptions {
  months?: number;
  expiresAt?: string;
  grantedMonths?: number;
}

export function applyAdminAccessAction(
  current: Pick<LearnerProfile, 'accessStatus' | 'expiresAt' | 'grantedMonths'>,
  action: AdminAccessAction,
  options: AdminAccessMutationOptions = {},
  nowMs: number = Date.now()
): {
  accessStatus: LearnerAccessStatus;
  expiresAt: string;
  grantedMonths: number;
  accessUpdatedAt: string;
} {
  const nowIso = new Date(nowMs).toISOString();
  const prevStatus = String(current.accessStatus || '').trim().toLowerCase();
  let nextStatus: LearnerAccessStatus = 'active';
  let nextExpiresAt = current.expiresAt || '';
  let nextGrantedMonths = Math.max(0, Number(current.grantedMonths) || 0);

  if (action === 'lock') {
    nextStatus = 'locked';
  } else if (action === 'unlock') {
    const expMs = nextExpiresAt ? new Date(nextExpiresAt).getTime() : NaN;
    nextStatus = !Number.isNaN(expMs) && expMs <= nowMs ? 'expired' : 'active';
  } else if (action === 'approve') {
    nextStatus = 'active';
    const currentExpMs = nextExpiresAt ? new Date(nextExpiresAt).getTime() : NaN;
    if (Number.isNaN(currentExpMs) || currentExpMs <= nowMs) {
      nextExpiresAt = addMonthsToAccessExpiry(undefined, 1, nowMs);
      nextGrantedMonths += 1;
    }
  } else if (action === 'grant_months') {
    const addM = Math.max(1, Math.min(24, Math.floor(Number(options.months) || 1)));
    nextStatus = 'active';
    nextExpiresAt = addMonthsToAccessExpiry(nextExpiresAt, addM, nowMs);
    nextGrantedMonths += addM;
  } else if (action === 'reduce_months') {
    const subM = Math.max(1, Math.min(24, Math.floor(Number(options.months) || 1)));
    const currentExpMs = nextExpiresAt ? new Date(nextExpiresAt).getTime() : NaN;
    if (!Number.isNaN(currentExpMs) && currentExpMs > nowMs) {
      nextExpiresAt = subtractMonthsFromAccessExpiry(nextExpiresAt, subM, nowMs);
      const nextExpMs = new Date(nextExpiresAt).getTime();
      nextStatus =
        prevStatus === 'locked'
          ? 'locked'
          : !Number.isNaN(nextExpMs) && nextExpMs <= nowMs
            ? 'expired'
            : 'active';
    } else {
      nextExpiresAt = nowIso;
      nextStatus = prevStatus === 'locked' ? 'locked' : 'expired';
    }
    nextGrantedMonths = Math.max(0, nextGrantedMonths - subM);
  } else if (action === 'set_expiry') {
    const parsedExpMs = options.expiresAt ? new Date(options.expiresAt).getTime() : NaN;
    if (!Number.isNaN(parsedExpMs)) {
      nextExpiresAt = new Date(parsedExpMs).toISOString();
      nextStatus =
        prevStatus === 'locked'
          ? 'locked'
          : parsedExpMs <= nowMs
            ? 'expired'
            : 'active';
      if (typeof options.grantedMonths === 'number' && Number.isFinite(options.grantedMonths)) {
        nextGrantedMonths = Math.max(0, Math.min(1200, Math.round(options.grantedMonths)));
      } else if (parsedExpMs <= nowMs) {
        nextGrantedMonths = 0;
      } else {
        const approxMonths = Math.max(
          1,
          Math.round((parsedExpMs - nowMs) / (1000 * 60 * 60 * 24 * 30.4375))
        );
        nextGrantedMonths = Math.min(1200, approxMonths);
      }
    } else {
      const curExpMs = nextExpiresAt ? new Date(nextExpiresAt).getTime() : NaN;
      nextStatus =
        prevStatus === 'locked'
          ? 'locked'
          : !Number.isNaN(curExpMs) && curExpMs <= nowMs
            ? 'expired'
            : 'active';
    }
  }

  return {
    accessStatus: nextStatus,
    expiresAt: nextExpiresAt,
    grantedMonths: nextGrantedMonths,
    accessUpdatedAt: nowIso,
  };
}

export function formatAccessDateDDMMYYYY(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function toLocalDateInputValue(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

