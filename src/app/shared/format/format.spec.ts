import { describe, expect, it } from 'vitest';
import { EMPTY, formatAmount, formatDate, formatQuantity } from './format';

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

  /* Parsed by hand: `new Date('2026-01-01')` is UTC midnight, which is still
     31 December in any timezone west of Greenwich. */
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
