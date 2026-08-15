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
