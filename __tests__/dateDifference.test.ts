import {
  calculateDateDifference,
  formatDateInput,
  formatIsoDate,
  parseDateOnly,
  parseDateWithFormat,
  shiftDateByDays,
} from '../lib/dateDifference';

describe('formatDateInput and formatIsoDate', () => {
  it('formats a local Date as YYYY-MM-DD with zero-padding by default', () => {
    const date = new Date(2026, 0, 5);
    expect(formatDateInput(date)).toBe('2026-01-05');
    expect(formatDateInput(date, 'DD/MM/YYYY')).toBe('05/01/2026');
    expect(formatDateInput(date, 'MM/DD/YYYY')).toBe('01/05/2026');
  });

  it('returns non-ISO input unchanged in formatIsoDate', () => {
    expect(formatIsoDate('invalid', 'DD/MM/YYYY')).toBe('invalid');
  });
});

describe('parseDateWithFormat', () => {
  it('parses DD/MM/YYYY, MM/DD/YYYY, and YYYY-MM-DD into canonical YYYY-MM-DD', () => {
    expect(parseDateWithFormat('01/11/2026', 'DD/MM/YYYY')).toBe('2026-11-01');
    expect(parseDateWithFormat('11/01/2026', 'MM/DD/YYYY')).toBe('2026-11-01');
    expect(parseDateWithFormat('2026-11-01', 'YYYY-MM-DD')).toBe('2026-11-01');
  });

  it('rejects empty or invalid formatted dates', () => {
    expect(parseDateWithFormat('', 'DD/MM/YYYY')).toBeNull();
    expect(parseDateWithFormat('2026-11-01', 'DD/MM/YYYY')).toBeNull();
    expect(parseDateWithFormat('31/02/2026', 'DD/MM/YYYY')).toBeNull();
    expect(parseDateWithFormat('13/01/2026', 'MM/DD/YYYY')).toBeNull();
  });
});

describe('parseDateOnly', () => {
  it('parses valid YYYY-MM-DD dates into UTC midnight', () => {
    const parsed = parseDateOnly('2026-12-02');
    expect(parsed).not.toBeNull();
    expect(parsed?.toISOString()).toBe('2026-12-02T00:00:00.000Z');
  });

  it('trims surrounding whitespace', () => {
    expect(parseDateOnly('  2026-02-28  ')?.toISOString()).toBe('2026-02-28T00:00:00.000Z');
  });

  it('rejects invalid formats and impossible calendar dates', () => {
    expect(parseDateOnly('')).toBeNull();
    expect(parseDateOnly('2026/12/02')).toBeNull();
    expect(parseDateOnly('2026-13-01')).toBeNull();
    expect(parseDateOnly('2026-00-10')).toBeNull();
    expect(parseDateOnly('2026-02-29')).toBeNull();
    expect(parseDateOnly('2026-02-30')).toBeNull();
    expect(parseDateOnly('2024-02-29')).not.toBeNull();
  });
});

describe('calculateDateDifference', () => {
  it('returns validation errors for missing or invalid dates', () => {
    expect(calculateDateDifference('', '2026-12-02')).toEqual({
      valid: false,
      error: 'Select or enter a target date.',
    });
    expect(calculateDateDifference('2026-12-02', '')).toEqual({
      valid: false,
      error: 'Select or enter a reference date.',
    });
    expect(calculateDateDifference('2026-02-30', '2026-12-02')).toEqual({
      valid: false,
      error: 'Target date must be a valid YYYY-MM-DD date.',
    });
    expect(calculateDateDifference('2026-12-02', 'not-a-date')).toEqual({
      valid: false,
      error: 'Reference date must be a valid YYYY-MM-DD date.',
    });
  });

  it('handles same day', () => {
    const result = calculateDateDifference('2026-12-02', '2026-12-02');
    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.direction).toBe('same');
    expect(result.years).toBe(0);
    expect(result.months).toBe(0);
    expect(result.days).toBe(0);
    expect(result.totalDays).toBe(0);
    expect(result.weeksText).toBe('0 days');
    expect(result.breakdownText).toBe('0 days');
    expect(result.summary).toBe('Same day (0 days difference)');
  });

  it('calculates past dates in years, months, and days', () => {
    const result = calculateDateDifference('2024-09-15', '2026-12-02');
    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.direction).toBe('past');
    expect(result.years).toBe(2);
    expect(result.months).toBe(2);
    expect(result.days).toBe(17);
    expect(result.totalMonths).toBe(26);
    expect(result.totalDays).toBe(808);
    expect(result.weeks).toBe(115);
    expect(result.remainingDays).toBe(3);
    expect(result.weeksText).toBe('115 weeks, 3 days');
    expect(result.breakdownText).toBe('2 years, 2 months, 17 days');
    expect(result.summary).toBe('2 years, 2 months, 17 days ago');
    expect(result.totalHours).toBe(808 * 24);
    expect(result.totalMinutes).toBe(808 * 24 * 60);
    expect(result.totalSeconds).toBe(808 * 24 * 60 * 60);
  });

  it('calculates future dates', () => {
    const result = calculateDateDifference('2027-01-02', '2026-12-02');
    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.direction).toBe('future');
    expect(result.years).toBe(0);
    expect(result.months).toBe(1);
    expect(result.days).toBe(0);
    expect(result.totalDays).toBe(31);
    expect(result.summary).toBe('in 1 month (1 month from reference)');
  });

  it('handles exact weeks with zero remaining days', () => {
    const result = calculateDateDifference('2026-12-16', '2026-12-02');
    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.totalDays).toBe(14);
    expect(result.weeks).toBe(2);
    expect(result.remainingDays).toBe(0);
    expect(result.weeksText).toBe('2 weeks');
  });

  it('calculates difference using DD/MM/YYYY format', () => {
    const result = calculateDateDifference('01/11/2026', '02/12/2026', 'DD/MM/YYYY');
    expect(result.valid).toBe(true);
    if (!result.valid) return;

    expect(result.targetDate).toBe('01/11/2026');
    expect(result.referenceDate).toBe('02/12/2026');
    expect(result.years).toBe(0);
    expect(result.months).toBe(1);
    expect(result.days).toBe(1);
    expect(result.totalDays).toBe(31);
    expect(result.summary).toBe('1 month, 1 day ago');
  });

  it('handles month-end borrowing across leap and non-leap Februaries and year boundaries', () => {
    // Non-leap year: 2023-01-31 to 2023-03-01 is 29 days (28 in Feb + 1)
    const nonLeap = calculateDateDifference('2023-01-31', '2023-03-01');
    expect(nonLeap.valid).toBe(true);
    if (!nonLeap.valid) return;
    expect(nonLeap.years).toBe(0);
    expect(nonLeap.months).toBe(0);
    expect(nonLeap.days).toBe(29);
    expect(nonLeap.totalDays).toBe(29);

    // Leap year: 2024-01-31 to 2024-03-01 is 30 days (29 in Feb + 1)
    const leap = calculateDateDifference('2024-03-01', '2024-01-31');
    expect(leap.valid).toBe(true);
    if (!leap.valid) return;
    expect(leap.years).toBe(0);
    expect(leap.months).toBe(0);
    expect(leap.days).toBe(30);
    expect(leap.totalDays).toBe(30);

    // Borrowing across a year boundary (January -> December -> November)
    const yearBoundary = calculateDateDifference('2025-11-30', '2026-01-15');
    expect(yearBoundary.valid).toBe(true);
    if (!yearBoundary.valid) return;
    expect(yearBoundary.years).toBe(0);
    expect(yearBoundary.months).toBe(1);
    expect(yearBoundary.days).toBe(16);
    expect(yearBoundary.totalDays).toBe(46);
  });
});

describe('shiftDateByDays', () => {
  it('shifts dates backward and forward across month and leap-year boundaries', () => {
    expect(shiftDateByDays('02/12/2026', -30, 'DD/MM/YYYY')).toBe('02/11/2026');
    expect(shiftDateByDays('02/12/2026', 45, 'DD/MM/YYYY')).toBe('16/01/2027');
    expect(shiftDateByDays('03/01/2024', -1, 'MM/DD/YYYY')).toBe('02/29/2024');
    expect(shiftDateByDays('2026-01-01', -1, 'YYYY-MM-DD')).toBe('2025-12-31');
    expect(shiftDateByDays('2026-12-02', 0, 'YYYY-MM-DD')).toBe('2026-12-02');
  });

  it('returns null for invalid dates, non-integer offsets, or out-of-range offsets', () => {
    expect(shiftDateByDays('invalid', -10, 'DD/MM/YYYY')).toBeNull();
    expect(shiftDateByDays('02/12/2026', 1.5, 'DD/MM/YYYY')).toBeNull();
    expect(shiftDateByDays('02/12/2026', Number.NaN, 'DD/MM/YYYY')).toBeNull();
    expect(shiftDateByDays('02/12/2026', 500_000, 'DD/MM/YYYY')).toBeNull();
  });
});
