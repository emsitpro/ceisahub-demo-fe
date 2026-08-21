export const COMPANY_STATUSES = ['AWAITING_APPROVE', 'APPROVED', 'REJECTED'] as const;

export type CompanyStatus = (typeof COMPANY_STATUSES)[number];

export interface Company {
  id: number;
  pubId: string | null;
  companyName: string | null;
  identityNumber: string | null;
  status: string | null;
  picName: string | null;
  picEmail: string | null;
  registeredAt: string | null;
  expiredDate: string | null;
  rejectReason: string | null;
  address?: string | null;
  identityType?: number | null;
}

export interface CompanyDetail extends Company {
  identityApi: string | null;
  apiNumber: string | null;
  kodeStatus: string | null;
  uniqueIdentifier: string | null;
  facility: number | null;
  nitku: string | null;
}

export interface CompanyListQuery {
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export const COMPANY_LIST_DEFAULTS: CompanyListQuery = {
  page: 1,
  pageSize: 10,
};

export function companyStatusLabel(status: string | null | undefined): string {
  return status ? status.replace(/_/g, ' ') : '—';
}

export interface CompanyStatusTone {
  background: string;
  foreground: string;
}

export function companyStatusTone(status: string | null | undefined): CompanyStatusTone {
  if (status === 'APPROVED') return { background: 'var(--ok-soft)', foreground: 'var(--ok)' };
  if (status === 'REJECTED') {
    return { background: 'var(--danger-soft)', foreground: 'var(--danger)' };
  }
  return { background: 'var(--warn-soft)', foreground: 'var(--warn)' };
}

