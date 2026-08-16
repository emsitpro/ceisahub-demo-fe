import type { Bc20DashboardStat } from '@features/pabean/bc20/models/bc20-dashboard.model';

export interface MonthlyBar {
  month: string;
  label: string;
  value: number;
  height: string;
}

const MONTH_LABEL = new Intl.DateTimeFormat('id-ID', { month: 'short' });

export function monthlyBars(stats: readonly Bc20DashboardStat[], year: number): MonthlyBar[] {
  const totals = new Map<string, number>();
  let max = 0;

  for (const stat of stats) {
    if (!stat.month.startsWith(`${year}-`)) continue;
    totals.set(stat.month, stat.totalPib);
    max = Math.max(max, stat.totalPib);
  }

  return Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${String(index + 1).padStart(2, '0')}`;
    const value = totals.get(month) ?? 0;

    return {
      month,
      label: MONTH_LABEL.format(new Date(year, index, 1)),
      value,
      height: value > 0 ? `${Math.max(2, Math.round((value / max) * 100))}%` : '0%',
    };
  });
}

export function toMonthKey(value: Date): string {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}`;
}
