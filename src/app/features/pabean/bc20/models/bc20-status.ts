export const BC20_STATUS_LABELS: Record<string, string> = {
  '000': 'Draft',
  '001': 'Perekaman Dokumen',
  '100': 'Penerimaan Data',
  '104': 'Kirim Dokumen Ke INSW',
  '105': 'LNSW - Penerimaan Dokumen',
  '106': 'LNSW - Cek Mandatory Content',
  '107': 'LNSW - Analyzing Point',
  '108': 'LNSW - Konfirmasi Skep',
  '110': 'Validasi',
  '111': 'Proses Validasi',
  '120': 'Reject',
  '130': 'Penerimaan Dokumen (setelah validasi)',
  '200': 'Analyzing Point',
  '205': 'Pengecekan Jaminan',
  '210': 'Payment Verification',
  '220': 'Pre-Notification',
  '225': 'Approval Similarity',
  '230': 'Siap Jalur',
  '240': 'Penjaluran',
  '300': 'Pemeriksaan Fisik',
  '330': 'Pemeriksaan Barang (dalam proses pemeriksaan fisik)',
  '400': 'Pemeriksaan Dokumen',
  '410': 'INP (Instruksi Periksa)',
  '415': 'LAB (Uji Laboratorium)',
  '440': 'SPTNP (Surat Penetapan Tarif dan/atau Nilai Pabean)',
  '500': 'Gate In TPS',
  '501': 'Gate Out TPS',
  '502': 'Pelekatan Segel',
  '503': 'Pembukaan Segel',
  '510': 'Gate In TPB (Tempat Penimbunan Berikat)',
  '511': 'Pembongkaran',
  '512': 'Stuffing',
  '513': 'Area Transit',
  '514': 'Gate Out TPB',
  '800': 'Selesai Proses',
  '900': 'Pembatalan',
  '960': 'Perekaman Perbaikan Portal',
  '961': 'Penelitian Perbaikan',
  '962': 'Perekaman Perbaikan Inhouse',
  '963': 'Validasi Perbaikan',
  '965': 'Penolakan Perbaikan',
  '966': 'Persetujuan Perbaikan',
  '969': 'Pembatalan Perbaikan',
  '970': 'Perbaikan Rh',
  '971': 'Perbaikan Rh Selesai',
  '981': 'Penelitian Unit Pengawas',
};

export function bc20StatusLabel(code: string | null | undefined): string {
  if (!code) return '—';
  return BC20_STATUS_LABELS[code] ?? code;
}

export const BC20_EDITABLE_STATUSES = ['000'] as const;

export function isBc20Editable(code: string | null | undefined): boolean {
  return !!code && (BC20_EDITABLE_STATUSES as readonly string[]).includes(code);
}
