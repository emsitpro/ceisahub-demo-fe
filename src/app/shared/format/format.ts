const AMOUNT = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const QUANTITY = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 4,
});

export const EMPTY = '—';

export function formatAmount(value: number | null | undefined): string {
  return value === null || value === undefined ? EMPTY : AMOUNT.format(value);
}

export function formatQuantity(value: number | null | undefined): string {
  return value === null || value === undefined ? EMPTY : QUANTITY.format(value);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return EMPTY;

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return EMPTY;

  const [, year, month, day] = match;
  return `${day}-${month}-${year}`;
}

const LONG_DATE = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatLongDate(value: Date): string {
  return LONG_DATE.format(value);
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatRelative(value: string | null | undefined, now = new Date()): string {
  if (!value) return EMPTY;

  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return EMPTY;

  const elapsed = now.getTime() - parsed;
  if (elapsed < MINUTE) return 'baru saja';
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)} menit lalu`;
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)} jam lalu`;
  if (elapsed < 7 * DAY) return `${Math.floor(elapsed / DAY)} hari lalu`;

  return formatDate(value);
}

export function toIsoDate(value: Date): string {
  const pad = (part: number): string => String(part).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

export function toIsoInstant(date: Date, time: string): string | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;

  const at = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    hours,
    minutes,
    0,
    0,
  );

  return Number.isNaN(at.getTime()) ? null : at.toISOString();
}

export function splitInstant(value: string | null | undefined): { date: Date; time: string } | null {
  if (!value) return null;

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const parsed = parseIsoDate(value);
    return parsed ? { date: parsed, time: '00:00' } : null;
  }

  const at = new Date(value);
  if (Number.isNaN(at.getTime())) return null;

  const pad = (part: number): string => String(part).padStart(2, '0');
  return {
    date: new Date(at.getFullYear(), at.getMonth(), at.getDate()),
    time: `${pad(at.getHours())}:${pad(at.getMinutes())}`,
  };
}

export function parseIsoDate(value: string | null | undefined): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return toIsoDate(date) === match[0] ? date : null;
}

export function formatDatePicker(value: Date | null): string {
  return value ? formatDate(toIsoDate(value)) : '';
}

const DATE_RANGE_SEPARATOR = ' — ';

export function formatDateRange(dates: [Date | null, Date | null]): string {
  return dates.map(formatDatePicker).filter(Boolean).join(DATE_RANGE_SEPARATOR);
}

export function parseDateRange(value: string): [Date, Date] | null {
  if (typeof value !== 'string') return null;

  const found = [...value.matchAll(/(\d{2})-(\d{2})-(\d{4})/g)]
    .map(([, day, month, year]) => parseIsoDate(`${year}-${month}-${day}`))
    .filter((date): date is Date => date !== null);

  const [start, end = start] = found;
  if (!start) return null;

  return start <= end ? [start, end] : [end, start];
}
