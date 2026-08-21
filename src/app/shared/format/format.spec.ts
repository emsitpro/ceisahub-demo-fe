import { describe, expect, it } from 'vitest';
import {
  EMPTY,
  formatAmount,
  formatDate,
  formatDatePicker,
  formatDateRange,
  formatLongDate,
  formatQuantity,
  formatRelative,
  splitInstant,
  toIsoInstant,
  parseDateRange,
  parseIsoDate,
  toIsoDate,
} from './format';

describe('formatAmount', () => {
  it('uses Indonesian grouping and two decimals', () => {
    expect(formatAmount(17394573)).toBe('17.394.573,00');
    expect(formatAmount(75305.7)).toBe('75.305,70');
  });

  it('keeps zero rather than showing it as empty', () => {
    expect(formatAmount(0)).toBe('0,00');
  });

  it('shows a dash when there is no value', () => {
    expect(formatAmount(null)).toBe(EMPTY);
    expect(formatAmount(undefined)).toBe(EMPTY);
  });
});

describe('formatQuantity', () => {
  it('keeps up to four decimals without padding whole numbers', () => {
    expect(formatQuantity(61980)).toBe('61.980');
    expect(formatQuantity(1898646.5)).toBe('1.898.646,5');
  });

  it('shows a dash when there is no value', () => {
    expect(formatQuantity(null)).toBe(EMPTY);
  });
});

describe('formatDate', () => {
  it('renders an ISO date as dd-MM-yyyy', () => {
    expect(formatDate('2026-05-31')).toBe('31-05-2026');
  });

  it('does not shift a date-only value across a timezone', () => {
    expect(formatDate('2026-01-01')).toBe('01-01-2026');
  });

  it('takes the date part of a full timestamp', () => {
    expect(formatDate('2026-08-15T06:24:06.821Z')).toBe('15-08-2026');
  });

  it('shows a dash for empty or malformed input', () => {
    expect(formatDate(null)).toBe(EMPTY);
    expect(formatDate('')).toBe(EMPTY);
    expect(formatDate('bukan tanggal')).toBe(EMPTY);
  });
});

describe('toIsoDate', () => {
  it('keeps the local calendar day, whatever the timezone', () => {
    expect(toIsoDate(new Date(2026, 0, 1))).toBe('2026-01-01');
    expect(toIsoDate(new Date(2026, 11, 31))).toBe('2026-12-31');
  });

  it('pads month and day to two digits', () => {
    expect(toIsoDate(new Date(2026, 7, 5))).toBe('2026-08-05');
  });
});

describe('parseIsoDate', () => {
  it('round-trips through toIsoDate without shifting a day', () => {
    for (const iso of ['2026-01-01', '2026-08-15', '2026-12-31']) {
      expect(toIsoDate(parseIsoDate(iso)!)).toBe(iso);
    }
  });

  it('returns null for anything that is not a plain date', () => {
    expect(parseIsoDate(null)).toBeNull();
    expect(parseIsoDate('')).toBeNull();
    expect(parseIsoDate('2026-08-15T06:24:06Z')).toBeNull();
    expect(parseIsoDate('bukan tanggal')).toBeNull();
  });
});

describe('formatDatePicker', () => {
  it('shows dd-MM-yyyy per the handoff', () => {
    expect(formatDatePicker(new Date(2026, 7, 15))).toBe('15-08-2026');
  });

  it('is empty when nothing is picked, so the placeholder shows', () => {
    expect(formatDatePicker(null)).toBe('');
  });
});

describe('parseDateRange', () => {
  it('reads back exactly what formatDateRange printed', () => {
    const range: [Date, Date] = [new Date(2026, 7, 1), new Date(2026, 7, 15)];

    expect(parseDateRange(formatDateRange(range))).toEqual(range);
  });

  /* dd-MM-yyyy contains dashes itself, so splitting on the separator is what
     breaks; the dates are matched by pattern instead. */
  it('is not confused by the dashes inside each date', () => {
    expect(parseDateRange('01-08-2026 — 15-08-2026')).toEqual([
      new Date(2026, 7, 1),
      new Date(2026, 7, 15),
    ]);
    expect(parseDateRange('01-08-2026 - 15-08-2026')).toEqual([
      new Date(2026, 7, 1),
      new Date(2026, 7, 15),
    ]);
  });

  it('treats a single date as a one-day range', () => {
    expect(parseDateRange('15-08-2026')).toEqual([new Date(2026, 7, 15), new Date(2026, 7, 15)]);
  });

  it('swaps a range typed backwards, which the API would reject', () => {
    expect(parseDateRange('15-08-2026 — 01-08-2026')).toEqual([
      new Date(2026, 7, 1),
      new Date(2026, 7, 15),
    ]);
  });

  it('rejects a date that does not exist instead of rolling it over', () => {
    expect(parseIsoDate('2026-02-31')).toBeNull();
    expect(parseDateRange('31-02-2026')).toBeNull();
  });

  it('returns null when there is no date in the text', () => {
    expect(parseDateRange('')).toBeNull();
    expect(parseDateRange('bukan tanggal')).toBeNull();
  });
});

describe('formatLongDate', () => {
  it('renders the dashboard date line in Indonesian', () => {
    expect(formatLongDate(new Date(2026, 1, 20))).toBe('Jumat, 20 Februari 2026');
  });
});

describe('formatRelative', () => {
  const now = new Date(2026, 7, 16, 14, 0, 0);

  it('counts minutes, hours and days', () => {
    expect(formatRelative('2026-08-16T13:58:00', now)).toBe('2 menit lalu');
    expect(formatRelative('2026-08-16T12:00:00', now)).toBe('2 jam lalu');
    expect(formatRelative('2026-08-13T14:00:00', now)).toBe('3 hari lalu');
  });

  it('falls back to a plain date beyond a week', () => {
    expect(formatRelative('2026-08-01T09:00:00', now)).toBe('01-08-2026');
  });

  it('handles the seconds-old and the unparseable case', () => {
    expect(formatRelative('2026-08-16T13:59:59', now)).toBe('baru saja');
    expect(formatRelative('bukan tanggal', now)).toBe(EMPTY);
    expect(formatRelative(null, now)).toBe(EMPTY);
  });
});

describe('toIsoInstant', () => {
  it('sends a UTC instant, which is what the timestamptz column accepts', () => {
    const iso = toIsoInstant(new Date(2026, 7, 21), '09:30');

    expect(iso).toMatch(/Z$/);
    expect(new Date(iso!).getHours()).toBe(9);
    expect(new Date(iso!).getMinutes()).toBe(30);
    expect(new Date(iso!).getDate()).toBe(21);
  });

  it('keeps the day the admin picked, whatever the offset', () => {
    const iso = toIsoInstant(new Date(2026, 0, 1), '00:00');

    expect(new Date(iso!).getFullYear()).toBe(2026);
    expect(new Date(iso!).getMonth()).toBe(0);
    expect(new Date(iso!).getDate()).toBe(1);
  });

  it('rejects a time that does not exist rather than rolling it over', () => {
    expect(toIsoInstant(new Date(2026, 7, 21), '24:00')).toBeNull();
    expect(toIsoInstant(new Date(2026, 7, 21), '10:60')).toBeNull();
    expect(toIsoInstant(new Date(2026, 7, 21), '')).toBeNull();
    expect(toIsoInstant(new Date(2026, 7, 21), 'pagi')).toBeNull();
  });
});

describe('splitInstant', () => {
  it('round-trips what toIsoInstant produced', () => {
    const iso = toIsoInstant(new Date(2026, 7, 21), '14:05')!;
    const split = splitInstant(iso)!;

    expect(toIsoDate(split.date)).toBe('2026-08-21');
    expect(split.time).toBe('14:05');
  });

  it('treats a date-only value as midnight local', () => {
    const split = splitInstant('2026-08-21')!;

    expect(toIsoDate(split.date)).toBe('2026-08-21');
    expect(split.time).toBe('00:00');
  });

  it('returns null when there is nothing usable', () => {
    expect(splitInstant(null)).toBeNull();
    expect(splitInstant('')).toBeNull();
    expect(splitInstant('bukan tanggal')).toBeNull();
  });
});
