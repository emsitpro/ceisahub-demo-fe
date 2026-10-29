export interface BarangSection {
  id: string;
  label: string;
}

export const BARANG_SECTIONS: readonly BarangSection[] = [
  { id: 'klas', label: 'Klasifikasi' },
  { id: 'uraian', label: 'Uraian & Spesifikasi' },
  { id: 'qty', label: 'Jumlah, Kemasan & Asal' },
  { id: 'nilai', label: 'Nilai' },
  { id: 'pungutan', label: 'Tarif & Fasilitas' },
];

export interface BarangTarif {
  bm: number | null;
  ppn: number | null;
  pph: number | null;
}

export interface BarangLevies {
  nilaiPabean: number;
  bm: number;
  ppn: number;
  pph: number;
  total: number;
}

function rate(value: number | null | undefined): number {
  return (value ?? 0) / 100;
}

export function barangLevies(
  nilaiPabean: number | null | undefined,
  tarif: BarangTarif,
): BarangLevies {
  const pabean = nilaiPabean ?? 0;
  const bm = pabean * rate(tarif.bm);
  const taxable = pabean + bm;

  const levies = {
    bm: Math.trunc(bm),
    ppn: Math.trunc(taxable * rate(tarif.ppn)),
    pph: Math.trunc(taxable * rate(tarif.pph)),
  };

  return {
    nilaiPabean: Math.trunc(pabean),
    ...levies,
    total: levies.bm + levies.ppn + levies.pph,
  };
}
