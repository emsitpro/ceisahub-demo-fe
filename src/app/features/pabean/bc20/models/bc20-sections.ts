export interface Bc20Section {
  id: string;
  label: string;
  short: string;
}

export const BC20_SECTIONS: readonly Bc20Section[] = [
  { id: 'header', label: 'Header', short: 'Header' },
  { id: 'entitas', label: 'Entitas', short: 'Entitas' },
  { id: 'dokumen', label: 'Dokumen', short: 'Dokumen' },
  { id: 'pengangkut', label: 'Pengangkut', short: 'Pengangkut' },
  { id: 'kemasan', label: 'Kemasan & Peti Kemas', short: 'Kemasan' },
  { id: 'transaksi', label: 'Transaksi', short: 'Transaksi' },
  { id: 'barang', label: 'Barang', short: 'Barang' },
  { id: 'pungutan', label: 'Pungutan', short: 'Pungutan' },
  { id: 'pernyataan', label: 'Pernyataan', short: 'Pernyataan' },
];
