export interface JenisIdentitas {
  kode: string;
  nama: string;
}

export const JENIS_IDENTITAS: readonly JenisIdentitas[] = [
  { kode: '2', nama: 'PASPOR' },
  { kode: '3', nama: 'KTP' },
  { kode: '4', nama: 'LAINNYA' },
  { kode: '5', nama: 'NPWP 15 DIGIT' },
  { kode: '6', nama: 'NPWP 16 DIGIT' },
];

export function jenisIdentitasLabel(kode: string | number | null | undefined): string {
  if (kode === null || kode === undefined || kode === '') return '';

  const code = String(kode);
  const found = JENIS_IDENTITAS.find((item) => item.kode === code);
  return found ? `${found.kode} — ${found.nama}` : code;
}
