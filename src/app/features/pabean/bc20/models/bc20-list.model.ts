export interface Bc20ListItem {
  nomorAju: string;
  nomorPendaftaran: string | null;
  kodeKantor: string;
  status: string;
  tglAju: string | null;
  tanggalPendaftaran: string | null;
  namaImportir: string | null;
  cif: number | null;
  nilaiBarang: number | null;
  jmlContainer: number | null;
  companyId: number;
  createdAt: string | null;
}

export type Bc20SortBy = 'CreatedAt' | 'NomorAju' | 'TglAju' | 'Status';

export interface Bc20ListQuery {
  kodeKantor?: string;
  status?: string;
  tanggalMulai?: string;
  tanggalAkhir?: string;
  searchNomorAju?: string;
  sortBy?: Bc20SortBy;
  sortDescending?: boolean;
  page?: number;
  pageSize?: number;
}

export const BC20_LIST_DEFAULTS: Bc20ListQuery = {
  sortBy: 'CreatedAt',
  sortDescending: true,
  page: 1,
  pageSize: 20,
};
