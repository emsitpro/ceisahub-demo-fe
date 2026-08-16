import type { Bc20ListQuery } from './bc20-list.model';

export interface Bc20Filter {
  searchNomorAju: string;
  tanggalMulai: string;
  tanggalAkhir: string;
  kodeKantor: string;
  status: string;
}

export const EMPTY_BC20_FILTER: Bc20Filter = {
  searchNomorAju: '',
  tanggalMulai: '',
  tanggalAkhir: '',
  kodeKantor: '',
  status: '',
};


export function bc20QueryToFilter(query: Bc20ListQuery): Bc20Filter {
  return {
    searchNomorAju: query.searchNomorAju ?? '',
    tanggalMulai: query.tanggalMulai ?? '',
    tanggalAkhir: query.tanggalAkhir ?? '',
    kodeKantor: query.kodeKantor ?? '',
    status: query.status ?? '',
  };
}


export function activeFilterCount(query: Bc20ListQuery): number {
  const set = (value: string | undefined): boolean => !!value?.trim();

  return (
    Number(set(query.searchNomorAju)) +
    Number(set(query.tanggalMulai) || set(query.tanggalAkhir)) +
    Number(set(query.kodeKantor)) +
    Number(set(query.status))
  );
}

export function bc20FilterToQuery(filter: Bc20Filter): Bc20ListQuery {
  const value = (raw: string): string | undefined => raw.trim() || undefined;

  return {
    searchNomorAju: value(filter.searchNomorAju),
    tanggalMulai: value(filter.tanggalMulai),
    tanggalAkhir: value(filter.tanggalAkhir),
    kodeKantor: value(filter.kodeKantor),
    status: value(filter.status),
  };
}
