export type DateDirection = 'past' | 'future' | 'same';

export type DateFormatOption = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

export const DATE_FORMATS: readonly DateFormatOption[] = [
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY-MM-DD',
];

export interface DateDifferenceBreakdown {
  valid: true;
  targetDate: string;
  referenceDate: string;
  targetIso: string;
  referenceIso: string;
  direction: DateDirection;
  years: number;
  months: number;
  days: number;
  totalDays: number;
  weeks: number;
  remainingDays: number;
  totalMonths: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  breakdownText: string;
  weeksText: string;
  summary: string;
}

export interface DateDifferenceError {
  valid: false;
  error: string;
}

export type DateDifferenceResult = DateDifferenceBreakdown | DateDifferenceError;

const MS_PER_DAY = 86_400_000;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const SLASH_DATE_PATTERN = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/;

/**
 * Formats a local Date into YYYY-MM-DD, or into the requested display format.
 */
export function formatDateInput(
  date: Date,
  format: DateFormatOption = 'YYYY-MM-DD'
): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return formatIsoDate(`${year}-${month}-${day}`, format);
}

/**
 * Formats a canonical YYYY-MM-DD string into the chosen DateFormatOption.
 */
export function formatIsoDate(
  isoDate: string,
  format: DateFormatOption = 'DD/MM/YYYY'
): string {
  const match = ISO_DATE_PATTERN.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, year, month, day] = match;
  if (format === 'DD/MM/YYYY') return `${day}/${month}/${year}`;
  if (format === 'MM/DD/YYYY') return `${month}/${day}/${year}`;
  return `${year}-${month}-${day}`;
}

/**
 * Parses a strict YYYY-MM-DD string into a UTC midnight Date.
 * Rejects impossible calendar dates such as 2026-02-30.
 */
export function parseDateOnly(raw: string): Date | null {
  const trimmed = raw.trim();
  const match = ISO_DATE_PATTERN.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }

  return utc;
}

/**
 * Parses a date string in the specified format into a canonical YYYY-MM-DD string.
 * Returns null if the string does not match the format or is an invalid calendar date.
 */
export function parseDateWithFormat(
  raw: string,
  format: DateFormatOption = 'DD/MM/YYYY'
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (format === 'YYYY-MM-DD') {
    const parsed = parseDateOnly(trimmed);
    return parsed ? trimmed : null;
  }

  const match = SLASH_DATE_PATTERN.exec(trimmed);
  if (!match) return null;

  const first = Number(match[1]);
  const second = Number(match[2]);
  const year = Number(match[3]);

  const day = format === 'DD/MM/YYYY' ? first : second;
  const month = format === 'DD/MM/YYYY' ? second : first;

  const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return parseDateOnly(iso) ? iso : null;
}

function pluralize(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? '' : 's'}`;
}

function formatBreakdownParts(years: number, months: number, days: number): string {
  const parts: string[] = [];
  if (years > 0) parts.push(pluralize(years, 'year'));
  if (months > 0) parts.push(pluralize(months, 'month'));
  if (days > 0 || parts.length === 0) parts.push(pluralize(days, 'day'));
  return parts.join(', ');
}

function formatWeeksText(weeks: number, remainingDays: number): string {
  if (weeks === 0) return pluralize(remainingDays, 'day');
  if (remainingDays === 0) return pluralize(weeks, 'week');
  return `${pluralize(weeks, 'week')}, ${pluralize(remainingDays, 'day')}`;
}

/**
 * Calculates the calendar and total-unit difference between a target date and
 * a reference date (which defaults to today in the UI).
 */
export function calculateDateDifference(
  targetRaw: string,
  referenceRaw: string,
  format: DateFormatOption = 'YYYY-MM-DD'
): DateDifferenceResult {
  if (!targetRaw.trim()) {
    return { valid: false, error: 'Select or enter a target date.' };
  }
  if (!referenceRaw.trim()) {
    return { valid: false, error: 'Select or enter a reference date.' };
  }

  const targetIso = parseDateWithFormat(targetRaw, format);
  if (!targetIso) {
    return { valid: false, error: `Target date must be a valid ${format} date.` };
  }

  const referenceIso = parseDateWithFormat(referenceRaw, format);
  if (!referenceIso) {
    return { valid: false, error: `Reference date must be a valid ${format} date.` };
  }

  const target = parseDateOnly(targetIso)!;
  const reference = parseDateOnly(referenceIso)!;

  const diffMs = target.getTime() - reference.getTime();
  const direction: DateDirection =
    diffMs === 0 ? 'same' : diffMs < 0 ? 'past' : 'future';

  const earlier = direction === 'past' ? target : reference;
  const later = direction === 'past' ? reference : target;

  let years = later.getUTCFullYear() - earlier.getUTCFullYear();
  let months = later.getUTCMonth() - earlier.getUTCMonth();
  let days = later.getUTCDate() - earlier.getUTCDate();

  let cursorYear = later.getUTCFullYear();
  let cursorMonth = later.getUTCMonth();

  while (days < 0) {
    months -= 1;
    // Step back one calendar month to borrow its exact number of days.
    const daysInPrevMonth = new Date(Date.UTC(cursorYear, cursorMonth, 0)).getUTCDate();
    days += daysInPrevMonth;
    cursorMonth -= 1;
    if (cursorMonth < 0) {
      cursorMonth = 11;
      cursorYear -= 1;
    }
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round(Math.abs(diffMs) / MS_PER_DAY);
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  const totalMonths = years * 12 + months;
  const totalHours = totalDays * 24;
  const totalMinutes = totalHours * 60;
  const totalSeconds = totalMinutes * 60;

  const breakdownText = formatBreakdownParts(years, months, days);
  const weeksText = formatWeeksText(weeks, remainingDays);

  let summary: string;
  if (direction === 'same') {
    summary = 'Same day (0 days difference)';
  } else if (direction === 'past') {
    summary = `${breakdownText} ago`;
  } else {
    summary = `in ${breakdownText} (${breakdownText} from reference)`;
  }

  return {
    valid: true,
    targetDate: formatIsoDate(targetIso, format),
    referenceDate: formatIsoDate(referenceIso, format),
    targetIso,
    referenceIso,
    direction,
    years,
    months,
    days,
    totalDays,
    weeks,
    remainingDays,
    totalMonths,
    totalHours,
    totalMinutes,
    totalSeconds,
    breakdownText,
    weeksText,
    summary,
  };
}

const MAX_SHIFT_DAYS = 365_000;

/**
 * Shifts a formatted date string by `deltaDays` (negative for past, positive for future)
 * using UTC calendar arithmetic and returns the resulting date in the same format.
 * Returns null if the input date is invalid or the offset is out of range.
 */
export function shiftDateByDays(
  baseRaw: string,
  deltaDays: number,
  format: DateFormatOption = 'YYYY-MM-DD'
): string | null {
  if (!Number.isInteger(deltaDays) || Math.abs(deltaDays) > MAX_SHIFT_DAYS) {
    return null;
  }

  const baseIso = parseDateWithFormat(baseRaw, format);
  if (!baseIso) return null;

  const baseUtc = parseDateOnly(baseIso);
  if (!baseUtc) return null;

  baseUtc.setUTCDate(baseUtc.getUTCDate() + deltaDays);
  const year = baseUtc.getUTCFullYear();
  if (year < 1 || year > 9999) return null;

  const shiftedIso = `${String(year).padStart(4, '0')}-${String(baseUtc.getUTCMonth() + 1).padStart(2, '0')}-${String(baseUtc.getUTCDate()).padStart(2, '0')}`;
  return formatIsoDate(shiftedIso, format);
}
