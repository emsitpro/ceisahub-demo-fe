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

/**
 * The API sends dates as ISO strings (`2026-05-31`, or a full timestamp).
 * Rendered dd-MM-yyyy, and parsed by hand so a date-only value is never
 * shifted a day by the browser's timezone.
 */
export function formatDate(value: string | null | undefined): string {
  if (!value) return EMPTY;

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return EMPTY;

  const [, year, month, day] = match;
  return `${day}-${month}-${year}`;
}

export function toIsoDate(value: Date): string {
  const pad = (part: number): string => String(part).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

export function parseIsoDate(value: string | null | undefined): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return toIsoDate(date) === match[0] ? date : null;
}

/** `dd-MM-yyyy`, the format the handoff specifies for every date field. */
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
