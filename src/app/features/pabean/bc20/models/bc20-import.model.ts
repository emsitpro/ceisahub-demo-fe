export type ViolationSeverity = 'Error' | 'Warning';

export interface ViolationTarget {
  sheet: string;
  cell: string | null;
  column: string | null;
  row: number | null;
}

export interface Violation {
  code: string;
  field: string;
  message: string;
  target: ViolationTarget | null;
  severity: ViolationSeverity;
}

export interface SheetSummary {
  name: string;
  rowCount: number;
  errorCount: number;
  warningCount: number;
}

export interface ImportSummary {
  totalErrors: number;
  totalWarnings: number;
  totalRows: number;
  affectedRows: number;
  affectedSheets: string[];
  sheets: SheetSummary[];
}

export interface Bc20ImportReport {
  isValid: boolean;
  summary: ImportSummary;
  violations: Violation[];
}

export interface Bc20ImportResult {
  nomorAju: string;
  jumlahItem: number;
  jumlahDokumen: number;
  jumlahKontainer: number;
  warnings: Violation[];
}
