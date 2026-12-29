import { Timestamp } from 'firebase/firestore';

export type PlanYears = 1 | 2 | 5;

export type SchoolSubscriptionState =
  | 'active'
  | 'expiring_soon'
  | 'expired'
  | 'disabled'
  | 'revoked';

export const PLAN_OPTIONS: Array<{
  years: PlanYears;
  labelEn: string;
  labelKn: string;
  shortLabel: string;
}> = [
  { years: 1, labelEn: '1 Year Plan', labelKn: '1 ವರ್ಷದ ಯೋಜನೆ', shortLabel: '1 Year' },
  { years: 2, labelEn: '2 Years Plan', labelKn: '2 ವರ್ಷಗಳ ಯೋಜನೆ', shortLabel: '2 Years' },
  { years: 5, labelEn: '5 Years Plan', labelKn: '5 ವರ್ಷಗಳ ಯೋಜನೆ', shortLabel: '5 Years' },
];

export const EXPIRING_SOON_DAYS = 30;

/**
 * Returns today's date as YYYY-MM-DD in local time.
 */
export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateParts(dateStr: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((dateStr || '').trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function addYearsToDateString(baseDateStr: string, addYears: number): string {
  const parts = parseDateParts(baseDateStr);
  if (!parts) {
    return addYearsToDateString(getTodayDateString(), addYears);
  }
  const targetYear = parts.year + addYears;
  // Clamp Feb 29 -> Feb 28 on non-leap years
  const lastDayOfMonth = new Date(Date.UTC(targetYear, parts.month, 0)).getUTCDate();
  const targetDay = Math.min(parts.day, lastDayOfMonth);
  return `${targetYear}-${String(parts.month).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
}

/**
 * Computes subscription end date (YYYY-MM-DD) for a start date and plan duration (1, 2, or 5 years).
 */
export function computeSubscriptionEnd(startDateStr: string, planYears: PlanYears): string {
  return addYearsToDateString(startDateStr, planYears);
}

/**
 * Extends a school's subscription by `addYears` from `max(today, currentEnd)`.
 */
export function extendSubscriptionEnd(
  currentEndStr: string | undefined,
  addYears: PlanYears
): string {
  const today = getTodayDateString();
  const base =
    currentEndStr && /^\d{4}-\d{2}-\d{2}$/.test(currentEndStr) && currentEndStr > today
      ? currentEndStr
      : today;
  return addYearsToDateString(base, addYears);
}

/**
 * Converts a YYYY-MM-DD expiry date to a Firestore Timestamp at end-of-day UTC
 * so Firestore security rules can enforce `request.time <= subscriptionEndAt`.
 */
export function dateStringToEndTimestamp(dateStr: string): Timestamp {
  const parts = parseDateParts(dateStr);
  if (!parts) {
    return Timestamp.fromDate(new Date());
  }
  const endUtc = Date.UTC(parts.year, parts.month - 1, parts.day, 23, 59, 59, 999);
  return Timestamp.fromMillis(endUtc);
}

/**
 * Returns remaining calendar days until `subscriptionEnd` (negative when expired).
 */
export function getDaysRemaining(subscriptionEnd?: string): number | null {
  if (!subscriptionEnd) return null;
  const parts = parseDateParts(subscriptionEnd);
  if (!parts) return null;
  const todayParts = parseDateParts(getTodayDateString());
  if (!todayParts) return null;
  const endMs = Date.UTC(parts.year, parts.month - 1, parts.day);
  const todayMs = Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day);
  return Math.round((endMs - todayMs) / (24 * 60 * 60 * 1000));
}

/**
 * Evaluates a school's effective license state.
 */
export function getSchoolSubscriptionState(
  school?: {
    subscriptionStatus?: 'active' | 'disabled' | 'revoked';
    status?: 'active' | 'disabled' | 'revoked';
    subscriptionEnd?: string;
  } | null
): SchoolSubscriptionState {
  if (!school) return 'active';
  const rawStatus = school.subscriptionStatus ?? school.status ?? 'active';
  if (rawStatus === 'revoked') return 'revoked';
  if (rawStatus === 'disabled') return 'disabled';
  const remaining = getDaysRemaining(school.subscriptionEnd);
  if (remaining !== null) {
    if (remaining < 0) return 'expired';
    if (remaining <= EXPIRING_SOON_DAYS) return 'expiring_soon';
  }
  return 'active';
}

export function isSchoolAccessBlocked(state: SchoolSubscriptionState): boolean {
  return state === 'disabled' || state === 'expired' || state === 'revoked';
}

export function formatPlanLabel(planYears?: number): string {
  if (planYears === 1) return '1 Year Plan';
  if (planYears === 2) return '2 Years Plan';
  if (planYears === 5) return '5 Years Plan';
  return planYears ? `${planYears} Years Plan` : 'Custom Plan';
}

export function formatDateDisplay(dateStr?: string): string {
  if (!dateStr) return '—';
  const parts = parseDateParts(dateStr);
  if (!parts) return dateStr;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${String(parts.day).padStart(2, '0')} ${months[parts.month - 1]} ${parts.year}`;
}

export function generateSchoolCode(name: string): string {
  const words = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const prefix =
    words.length >= 2
      ? words
          .slice(0, 4)
          .map((w) => w[0])
          .join('')
      : (words[0] || 'SCH').slice(0, 5);
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${suffix}`.slice(0, 32);
}

/**
 * Normalizes a school UDISE code to uppercase alphanumeric characters and hyphens.
 */
export function normalizeUdiseCode(raw?: string | null): string {
  return (raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 24);
}

export function getSubscriptionBadgeMeta(state: SchoolSubscriptionState): {
  labelEn: string;
  labelKn: string;
  className: string;
} {
  switch (state) {
    case 'revoked':
      return {
        labelEn: 'Admin Revoked',
        labelKn: 'ಅಡ್ಮಿನ್ ಅಧಿಕಾರ ರದ್ದು',
        className: 'bg-rose-100 text-rose-800 border-rose-300',
      };
    case 'disabled':
      return {
        labelEn: 'Disabled',
        labelKn: 'ನಿಷ್ಕ್ರಿಯ',
        className: 'bg-slate-200 text-slate-700 border-slate-300',
      };
    case 'expired':
      return {
        labelEn: 'Expired',
        labelKn: 'ಅವಧಿ ಮುಗಿದಿದೆ',
        className: 'bg-red-100 text-red-800 border-red-200',
      };
    case 'expiring_soon':
      return {
        labelEn: 'Expiring Soon',
        labelKn: 'ಶೀಘ್ರದಲ್ಲೇ ಮುಕ್ತಾಯ',
        className: 'bg-amber-100 text-amber-800 border-amber-200',
      };
    default:
      return {
        labelEn: 'Active',
        labelKn: 'ಸಕ್ರಿಯ',
        className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      };
  }
}
