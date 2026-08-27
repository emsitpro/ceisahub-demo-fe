import { EMPTY, formatQuantity } from '@shared/format/format';
import { problemOf, type ProblemDetails } from '@shared/validation/problem';
import type {
  Bc20ImportReport,
  SheetSummary,
  Violation,
  ViolationSeverity,
} from './bc20-import.model';

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

const SAMPLE_ROWS = 4;

export interface FindingGroup {
  key: string;
  severity: ViolationSeverity;
  rule: string;
  sheet: string;
  column: string;
  count: number;
  rows: string;
}

export interface ImportTally {
  totalRows: number;
  readyRows: number;
  brokenRows: number;
  warnings: number;
}

export interface SheetState {
  label: string;
  tone: 'ok' | 'warn' | 'danger';
}

export function groupViolations(violations: readonly Violation[]): FindingGroup[] {
  const groups = new Map<string, FindingGroup & { sampleRows: number[] }>();

  for (const violation of violations) {
    const sheet = violation.target?.sheet ?? '';
    const column = violation.target?.column ?? violation.field ?? '';
    const row = violation.target?.row ?? null;
    const key = `${violation.severity}|${violation.code}|${sheet}|${column}`;

    let group = groups.get(key);
    if (!group) {
      group = {
        key,
        severity: violation.severity,
        rule: violation.message,
        sheet: sheet || EMPTY,
        column: column || EMPTY,
        count: 0,
        rows: EMPTY,
        sampleRows: [],
      };
      groups.set(key, group);
    }

    group.count += 1;
    if (row !== null) group.sampleRows.push(row);
  }

  return [...groups.values()]
    .map(({ sampleRows, ...group }) => ({ ...group, rows: formatRows(sampleRows, group.count) }))
    .sort(bySeverityThenCount);
}

export function importTally(report: Bc20ImportReport): ImportTally {
  const brokenRows = distinctRows(report.violations.filter((v) => v.severity === 'Error'));
  const totalRows = report.summary.totalRows;

  return {
    totalRows,
    readyRows: Math.max(0, totalRows - brokenRows),
    brokenRows,
    warnings: report.summary.totalWarnings,
  };
}

export function distinctRows(violations: readonly Violation[]): number {
  const rows = new Set<string>();
  for (const violation of violations) {
    const target = violation.target;
    if (target && target.row !== null) rows.add(`${target.sheet}|${target.row}`);
  }
  return rows.size;
}

export interface ImportRejection {
  violations: Violation[];
  message: string | null;
}

export function importRejection(error: unknown): ImportRejection | null {
  const problem = problemOf(error);
  if (!problem) return null;

  const violations = (problem as ProblemDetails & { violations?: unknown }).violations;
  if (!Array.isArray(violations) || violations.length === 0) return null;

  return {
    violations: violations as Violation[],
    message: problem.detail ?? problem.title ?? null,
  };
}

export function sheetState(sheet: SheetSummary): SheetState {
  if (sheet.errorCount > 0) {
    return { label: `${formatQuantity(sheet.errorCount)} Tidak Valid`, tone: 'danger' };
  }
  if (sheet.warningCount > 0) {
    return { label: `${formatQuantity(sheet.warningCount)} peringatan`, tone: 'warn' };
  }
  return { label: 'Valid', tone: 'ok' };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;

  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${Math.round(kilobytes)} KB`;

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}

export function fileRejection(file: File): string | null {
  if (!file.name.toLowerCase().endsWith('.xlsx')) {
    return 'Berkas harus .xlsx sesuai template.';
  }
  if (file.size > MAX_FILE_BYTES) {
    return `Ukuran berkas ${formatFileSize(file.size)} melebihi batas 10 MB.`;
  }
  return null;
}

const CHECKED_DATE = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function formatCheckedAt(at: Date): string {
  const pad = (part: number): string => String(part).padStart(2, '0');
  return `${CHECKED_DATE.format(at)} · ${pad(at.getHours())}:${pad(at.getMinutes())}`;
}

function formatRows(rows: readonly number[], count: number): string {
  if (rows.length === 0) return EMPTY;

  const unique = [...new Set(rows)].sort((a, b) => a - b);
  const shown = unique.slice(0, SAMPLE_ROWS);
  const rest = count - shown.length;

  return rest > 0 ? `${shown.join(', ')} … +${rest}` : shown.join(', ');
}

function bySeverityThenCount(a: FindingGroup, b: FindingGroup): number {
  if (a.severity !== b.severity) return a.severity === 'Error' ? -1 : 1;
  return b.count - a.count;
}
