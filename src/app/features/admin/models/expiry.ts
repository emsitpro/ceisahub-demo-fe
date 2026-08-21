import type { Company } from './company.model';

const DAY = 86_400_000;
const MONTH_DAYS = 30;

export interface Expiry {
  text: string;
  color: string;
  days: number;
}

export function expiryOf(expiredDate: string | null | undefined, now = new Date()): Expiry | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(expiredDate ?? '');
  if (!match) return null;

  const [, year, month, day] = match;
  const due = new Date(Number(year), Number(month) - 1, Number(day));
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((due.getTime() - today.getTime()) / DAY);

  if (days < 0) {
    const past = Math.abs(days);
    const text =
      past < MONTH_DAYS
        ? `lewat ${past} hari`
        : `lewat ${Math.floor(past / MONTH_DAYS)} bulan`;
    return { text, color: 'var(--danger)', days };
  }

  if (days <= MONTH_DAYS) {
    return { text: `${days} hari lagi`, color: 'var(--warn)', days };
  }

  return { text: `${Math.floor(days / MONTH_DAYS)} bulan lagi`, color: 'var(--text-3)', days };
}

export function expiringSoonest(companies: readonly Company[], take: number, now = new Date()) {
  return companies
    .map((company) => ({ company, expiry: expiryOf(company.expiredDate, now) }))
    .filter((row): row is { company: Company; expiry: Expiry } => row.expiry !== null)
    .sort((a, b) => a.expiry.days - b.expiry.days)
    .slice(0, take);
}
