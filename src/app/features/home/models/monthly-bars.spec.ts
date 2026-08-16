import { describe, expect, it } from 'vitest';
import { monthlyBars, toMonthKey } from './monthly-bars';

describe('monthlyBars', () => {
  it('always returns twelve months, in order, with Indonesian labels', () => {
    const bars = monthlyBars([], 2026);

    expect(bars).toHaveLength(12);
    expect(bars.map((b) => b.label)).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'Mei',
      'Jun',
      'Jul',
      'Agu',
      'Sep',
      'Okt',
      'Nov',
      'Des',
    ]);
    expect(bars[0].month).toBe('2026-01');
    expect(bars[11].month).toBe('2026-12');
  });

  it('fills months the API left out with zero', () => {
    const bars = monthlyBars([{ month: '2026-03', totalPib: 4, totalInvoice: 0, totalQty: 0 }], 2026);

    expect(bars[1].value).toBe(0);
    expect(bars[2].value).toBe(4);
  });

  it('scales heights against the tallest month', () => {
    const bars = monthlyBars(
      [
        { month: '2026-01', totalPib: 5, totalInvoice: 0, totalQty: 0 },
        { month: '2026-02', totalPib: 20, totalInvoice: 0, totalQty: 0 },
      ],
      2026,
    );

    expect(bars[0].height).toBe('25%');
    expect(bars[1].height).toBe('100%');
  });

  it('never renders an existing month as a zero-height bar', () => {
    const bars = monthlyBars(
      [
        { month: '2026-01', totalPib: 1, totalInvoice: 0, totalQty: 0 },
        { month: '2026-02', totalPib: 900, totalInvoice: 0, totalQty: 0 },
      ],
      2026,
    );

    expect(bars[0].height).toBe('2%');
  });

  it('drops months from another year, so nothing is double-counted', () => {
    const bars = monthlyBars(
      [
        { month: '2025-12', totalPib: 99, totalInvoice: 0, totalQty: 0 },
        { month: '2026-01', totalPib: 3, totalInvoice: 0, totalQty: 0 },
      ],
      2026,
    );

    expect(bars[0].value).toBe(3);
    expect(bars[0].height).toBe('100%');
  });

  it('does not divide by zero when the year is empty', () => {
    expect(monthlyBars([], 2026).every((b) => b.height === '0%')).toBe(true);
  });
});

describe('toMonthKey', () => {
  it('pads the month and stays on the local calendar', () => {
    expect(toMonthKey(new Date(2026, 0, 31))).toBe('2026-01');
    expect(toMonthKey(new Date(2026, 11, 1))).toBe('2026-12');
  });
});
