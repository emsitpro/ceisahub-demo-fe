import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import type { Bc20ImportReport, Violation } from './bc20-import.model';
import {
  fileRejection,
  formatCheckedAt,
  formatFileSize,
  groupViolations,
  importRejection,
  importTally,
  sheetState,
} from './import-findings';

function violation(partial: Partial<Violation> & { code: string; row?: number }): Violation {
  const { row, ...rest } = partial;
  return {
    code: rest.code,
    field: rest.field ?? 'Kode Satuan',
    message: rest.message ?? 'Kode satuan tidak sesuai referensi',
    severity: rest.severity ?? 'Error',
    target:
      row === undefined
        ? null
        : {
            sheet: rest.target?.sheet ?? 'Barang',
            cell: `C${row}`,
            column: rest.field ?? 'Kode Satuan',
            row,
          },
  };
}

describe('groupViolations', () => {
  it('collapses one rule into one row with a count and four sample rows', () => {
    const violations = [12, 19, 27, 31, 44, 58].map((row) =>
      violation({ code: 'InvalidUnit', row }),
    );

    expect(groupViolations(violations)).toEqual([
      {
        key: 'Error|InvalidUnit|Barang|Kode Satuan',
        severity: 'Error',
        rule: 'Kode satuan tidak sesuai referensi',
        sheet: 'Barang',
        column: 'Kode Satuan',
        count: 6,
        rows: '12, 19, 27, 31 … +2',
      },
    ]);
  });

  it('leaves out the ellipsis when the group fits in four rows', () => {
    const violations = [19, 233, 641, 902].map((row) => violation({ code: 'ZeroQty', row }));

    expect(groupViolations(violations)[0].rows).toBe('19, 233, 641, 902');
  });

  it('sorts sample rows even when the violations arrive out of order', () => {
    const violations = [902, 19, 641, 233, 7].map((row) => violation({ code: 'ZeroQty', row }));

    expect(groupViolations(violations)[0].rows).toBe('7, 19, 233, 641 … +1');
  });

  it('keeps the same code apart when it lands on a different column or sheet', () => {
    const groups = groupViolations([
      violation({ code: 'Required', field: 'Harga', row: 27 }),
      violation({ code: 'Required', field: 'Pos Tarif', row: 27 }),
    ]);

    expect(groups).toHaveLength(2);
    expect(groups.map((group) => group.column)).toEqual(['Harga', 'Pos Tarif']);
  });

  it('puts errors above warnings, then the biggest count first', () => {
    const groups = groupViolations([
      violation({ code: 'Manifest', severity: 'Warning', field: 'Nomor B/L', row: 2 }),
      violation({ code: 'ZeroQty', field: 'Jumlah Satuan', row: 19 }),
      violation({ code: 'InvalidUnit', row: 12 }),
      violation({ code: 'InvalidUnit', row: 13 }),
    ]);

    expect(groups.map((group) => [group.severity, group.count])).toEqual([
      ['Error', 2],
      ['Error', 1],
      ['Warning', 1],
    ]);
  });

  it('still shows a violation that has no target at all', () => {
    const groups = groupViolations([
      {
        code: 'EmptyItems',
        field: '',
        message: 'Sheet Barang kosong',
        severity: 'Error',
        target: null,
      },
    ]);

    expect(groups[0]).toMatchObject({ sheet: '—', column: '—', rows: '—', count: 1 });
  });

  it('keeps the sheet of a violation that only knows its sheet', () => {
    const groups = groupViolations([
      {
        code: 'EmptyItems',
        field: '',
        message: 'Lembar Barang tidak punya satu baris pun.',
        severity: 'Error',
        target: { sheet: 'Barang', cell: null, column: null, row: null },
      },
    ]);

    expect(groups[0]).toMatchObject({ sheet: 'Barang', column: '—', rows: '—', count: 1 });
  });
});

describe('importTally', () => {
  const report = (
    violations: Violation[],
    totalRows: number,
    totalWarnings: number,
  ): Bc20ImportReport => ({
    isValid: violations.every((v) => v.severity !== 'Error'),
    violations,
    summary: {
      totalErrors: violations.filter((v) => v.severity === 'Error').length,
      totalWarnings,
      totalRows,
      affectedRows: 0,
      affectedSheets: [],
      sheets: [],
    },
  });

  it('counts a row once even when it breaks several rules', () => {
    const tally = importTally(
      report(
        [
          violation({ code: 'InvalidUnit', row: 27 }),
          violation({ code: 'Required', field: 'Harga', row: 27 }),
          violation({ code: 'InvalidUnit', row: 31 }),
        ],
        1000,
        0,
      ),
    );

    expect(tally).toEqual({ totalRows: 1000, readyRows: 998, brokenRows: 2, warnings: 0 });
  });

  it('does not count a warning-only row as needing a fix', () => {
    const tally = importTally(
      report([violation({ code: 'Manifest', severity: 'Warning', row: 2 })], 1000, 1),
    );

    expect(tally).toEqual({ totalRows: 1000, readyRows: 1000, brokenRows: 0, warnings: 1 });
  });

  it('never reports a negative number of ready rows', () => {
    const tally = importTally(report([violation({ code: 'InvalidUnit', row: 5 })], 0, 0));

    expect(tally.readyRows).toBe(0);
  });
});

describe('sheetState', () => {
  it('reports errors ahead of warnings', () => {
    expect(
      sheetState({ name: 'Barang', rowCount: 1000, errorCount: 700, warningCount: 3 }),
    ).toEqual({
      label: '700 Tidak Valid',
      tone: 'danger',
    });
  });

  it('reports warnings when there is no error', () => {
    expect(sheetState({ name: 'Dokumen', rowCount: 2, errorCount: 0, warningCount: 1 })).toEqual({
      label: '1 peringatan',
      tone: 'warn',
    });
  });

  it('reports a clean sheet as valid', () => {
    expect(sheetState({ name: 'Header', rowCount: 1, errorCount: 0, warningCount: 0 })).toEqual({
      label: 'Valid',
      tone: 'ok',
    });
  });
});

describe('formatFileSize', () => {
  it('formats bytes, kilobytes and megabytes', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(254_000)).toBe('248 KB');
    expect(formatFileSize(10 * 1024 * 1024)).toBe('10.0 MB');
  });
});

describe('fileRejection', () => {
  const fileOf = (name: string, size: number): File => ({ name, size }) as File;

  it('accepts an .xlsx under the limit', () => {
    expect(fileRejection(fileOf('PIB-MIDJOC-306.xlsx', 254_000))).toBeNull();
  });

  it('rejects anything that is not .xlsx', () => {
    expect(fileRejection(fileOf('PIB.xls', 1000))).toBe('Berkas harus .xlsx sesuai template.');
  });

  it('rejects a file over 10 MB before it reaches the server', () => {
    expect(fileRejection(fileOf('besar.xlsx', 11 * 1024 * 1024))).toBe(
      'Ukuran berkas 11.0 MB melebihi batas 10 MB.',
    );
  });
});

describe('importRejection', () => {
  const httpError = (status: number, body: unknown): HttpErrorResponse =>
    new HttpErrorResponse({ status, error: body });

  it('reads violations out of a 422 and prefers the Indonesian detail', () => {
    const rejection = importRejection(
      httpError(422, {
        title: 'One or more validation errors occurred during Excel import.',
        detail: 'Import gagal dengan 2 error.',
        violations: [
          violation({ code: 'InvalidUnit', row: 12 }),
          violation({ code: 'InvalidUnit', row: 19 }),
        ],
      }),
    );

    expect(rejection?.message).toBe('Import gagal dengan 2 error.');
    expect(rejection?.violations).toHaveLength(2);
  });

  it('leaves a file-level 400 to the plain banner', () => {
    expect(importRejection(httpError(400, { title: 'Format berkas tidak dikenali.' }))).toBeNull();
  });

  it('ignores a 422 whose violations came back empty', () => {
    expect(importRejection(httpError(422, { detail: 'x', violations: [] }))).toBeNull();
  });

  it('ignores anything that is not an HTTP error', () => {
    expect(importRejection(new Error('offline'))).toBeNull();
  });
});

describe('formatCheckedAt', () => {
  it('formats the check stamp the way the design writes it', () => {
    expect(formatCheckedAt(new Date(2026, 7, 15, 9, 41))).toBe('15 Agu 2026 · 09:41');
  });
});
