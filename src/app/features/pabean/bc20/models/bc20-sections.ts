export interface Bc20Section {
  id: string;
  label: string;
  short: string;
  icon: string;
}

export const BC20_SECTIONS: readonly Bc20Section[] = [
  { id: 'header', label: 'Header', short: 'Header', icon: 'lucideFileText' },
  { id: 'entitas', label: 'Entitas', short: 'Entitas', icon: 'lucideUsers' },
  { id: 'dokumen', label: 'Dokumen', short: 'Dokumen', icon: 'lucidePaperclip' },
  { id: 'pengangkut', label: 'Pengangkut', short: 'Pengangkut', icon: 'lucideTruck' },
  { id: 'kemasan', label: 'Kemasan & Peti Kemas', short: 'Kemasan', icon: 'lucidePackage' },
  { id: 'transaksi', label: 'Transaksi', short: 'Transaksi', icon: 'lucideDollarSign' },
  { id: 'barang', label: 'Barang', short: 'Barang', icon: 'lucideBox' },
  { id: 'pungutan', label: 'Pungutan', short: 'Pungutan', icon: 'lucidePercent' },
  { id: 'pernyataan', label: 'Pernyataan', short: 'Pernyataan', icon: 'lucideCheckSquare' },
];
