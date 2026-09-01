import type { Bc20CostComponentItemsResponse } from '@api/models/bc-20-cost-component-items-response';
import type { UpsertBc20KomponenBiayaRequest } from '@api/models/upsert-bc-20-komponen-biaya-request';

export type CostComponentCode = 'kodeIncoterm' | 'kodeAsuransi';

export type CostComponentField = Exclude<keyof UpsertBc20KomponenBiayaRequest, CostComponentCode>;

export type CostComponentValues = Partial<Record<CostComponentField, number | null | undefined>>;

export interface CostComponentRow {
  label: string;
  field: CostComponentField;
}

export const PENAMBAH_ROWS: readonly CostComponentRow[] = [
  { label: 'Komisi penjualan dan jasa perantara', field: 'komisiPenjualan' },
  { label: 'Biaya pengemasan', field: 'biayaPengemasan' },
  { label: 'Biaya pengepakan', field: 'biayaPengepakan' },
  { label: 'Nilai bantuan (assist)', field: 'assist' },
  { label: 'Royalti dan biaya lisensi', field: 'royalti' },
  { label: 'Proceeds', field: 'proceeds' },
  { label: 'Biaya transportasi / freight', field: 'biayaTransportasi' },
  {
    label: 'Biaya pemuatan, pembongkaran dan penanganan yang belum termasuk biaya transportasi',
    field: 'biayaPemuatan',
  },
  { label: 'Asuransi / insurance', field: 'asuransi' },
  { label: 'Garansi', field: 'garansi' },
];

export const PENGURANG_ROWS: readonly CostComponentRow[] = [
  {
    label: 'Biaya dari kegiatan pembeli untuk kepentingan sendiri',
    field: 'biayaKepentinganSendiri',
  },
  { label: 'Biaya yang terjadi setelah pengimporan barang', field: 'pascaImpor' },
  { label: 'Biaya pajak internal di negara pengekspor', field: 'pajakInternal' },
  { label: 'Bunga', field: 'bunga' },
  { label: 'Deviden', field: 'deviden' },
];

export const VD_FIELDS: readonly CostComponentField[] = [
  'assist',
  'royalti',
  'proceeds',
  'biayaTransportasi',
  'asuransi',
];

export interface CostComponentTotals {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
  total: number;
}

function value(values: CostComponentValues, field: CostComponentField): number {
  return values[field] ?? 0;
}

function total(values: CostComponentValues, rows: readonly CostComponentRow[]): number {
  return rows.reduce((sum, row) => sum + value(values, row.field), 0);
}

export function costComponentTotals(values: CostComponentValues, vd = 0): CostComponentTotals {
  const a = value(values, 'hargaInvoice') + value(values, 'pembayaranTidakLangsung');
  const b = value(values, 'diskon');
  const c = a - b;
  const d = total(values, PENAMBAH_ROWS);
  const e = c + d;
  const f = total(values, PENGURANG_ROWS);

  return { a, b, c, d, e, f, total: e - f + vd };
}

export function estimationTotals(
  estimation: Bc20CostComponentItemsResponse | null | undefined,
): CostComponentTotals {
  return costComponentTotals(estimation ?? {});
}

export function isCostComponentFilled(
  fix: Bc20CostComponentItemsResponse | null | undefined,
): boolean {
  return (fix?.hargaInvoice ?? 0) > 0;
}
