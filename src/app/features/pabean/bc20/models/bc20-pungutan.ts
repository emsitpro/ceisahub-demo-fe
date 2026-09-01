import type { Bc20PungutanResponse } from '@api/models/bc-20-pungutan-response';

export const PUNGUTAN_FASILITAS: readonly { code: string; label: string }[] = [
  { code: '1', label: 'DIBAYAR' },
  { code: '2', label: 'DTP' },
  { code: '9', label: 'DITUNDA' },
  { code: '6', label: 'TIDAK DIPUNGUT' },
  { code: '5', label: 'DIBEBASKAN' },
  { code: '7', label: 'SUDAH DILUNASI' },
];

const JENIS_ORDER = ['BM', 'PPN', 'PPH'];

export interface PungutanRow {
  name: string;
  values: number[];
  total: boolean;
}

export function pungutanRows(
  items: readonly Bc20PungutanResponse[] | null | undefined,
): PungutanRow[] {
  const found = new Set<string>();
  for (const item of items ?? []) {
    if (item.jenisTarif) found.add(item.jenisTarif);
  }

  const names = [
    ...JENIS_ORDER,
    ...[...found].filter((name) => !JENIS_ORDER.includes(name)).sort(),
  ];

  const rows = names.map((name) => ({
    name,
    total: false,
    values: PUNGUTAN_FASILITAS.map(({ code }) =>
      (items ?? [])
        .filter((item) => item.jenisTarif === name && item.kodeFasilitas === code)
        .reduce((sum, item) => sum + (item.nilaiPungutan ?? 0), 0),
    ),
  }));

  return [
    ...rows,
    {
      name: 'TOTAL',
      total: true,
      values: PUNGUTAN_FASILITAS.map((_, column) =>
        rows.reduce((sum, row) => sum + row.values[column], 0),
      ),
    },
  ];
}
