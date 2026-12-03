import type { LearnerAccessStatus, LearnerProfile } from '../types';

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

export function formatAccessDateDDMMYYYY(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}
