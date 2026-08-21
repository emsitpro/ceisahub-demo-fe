import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideListFilter, lucideSearch } from '@ng-icons/lucide';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { problemMessage } from '@shared/validation/problem';
import { CompaniesApi } from '../../data/companies.api';
import {
  companyStatusLabel,
  companyStatusTone,
  COMPANY_LIST_DEFAULTS,
} from '../../models/company.model';
import type { Company, CompanyListQuery } from '../../models/company.model';
import { HlmButtonImports } from '@spartan-ng/helm/button';

const TABS = [
  { label: 'Semua', status: undefined },
  { label: 'Menunggu', status: 'AWAITING_APPROVE' },
  { label: 'Disetujui', status: 'APPROVED' },
  { label: 'Ditolak', status: 'REJECTED' },
] as const;

@Component({
  selector: 'app-companies-list',
  imports: [NgIcon, HlmSpinner, HlmEmptyImports, HlmButtonImports],
  viewProviders: [provideIcons({ lucideSearch, lucideListFilter })],
  templateUrl: './companies-list.html',
})
export class CompaniesList {
  private readonly _api = inject(CompaniesApi);
  private readonly _router = inject(Router);

  protected readonly tabs = TABS;
  protected readonly tone = companyStatusTone;
  protected readonly statusLabel = companyStatusLabel;
  protected readonly isoDate = isoDate;

  protected readonly query = signal<CompanyListQuery>({ ...COMPANY_LIST_DEFAULTS });

  protected readonly page = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this._api.list(params),
  });

  protected readonly rows = computed(() => this.page.value()?.data ?? []);
  protected readonly meta = computed(() => this.page.value()?.meta);

  protected readonly awaiting = rxResource({
    params: () => ({ status: 'AWAITING_APPROVE', page: 1, pageSize: 1 }),
    stream: ({ params }) => this._api.list(params),
  });

  protected readonly awaitingTotal = computed(() => this.awaiting.value()?.meta.totalCount);

  protected readonly errorMessage = computed(() => {
    const error = this.page.error();
    return error ? problemMessage(error, 'Gagal memuat daftar perusahaan.') : null;
  });

  protected readonly rangeLabel = computed(() => {
    const meta = this.meta();
    return meta ? `${this.rows().length} dari ${meta.totalCount}` : '';
  });

  protected readonly pages = computed(() => {
    const total = this.meta()?.totalPages ?? 1;
    return Array.from({ length: total }, (_, index) => index + 1);
  });

  protected readonly canPrev = computed(() => (this.meta()?.page ?? 1) > 1);
  protected readonly canNext = computed(() => {
    const meta = this.meta();
    return meta ? meta.page < meta.totalPages : false;
  });

  protected selectTab(status: string | undefined): void {
    this.query.update((q) => ({ ...q, status, page: 1 }));
  }

  protected search(value: string): void {
    this.query.update((q) => ({ ...q, search: value.trim() || undefined, page: 1 }));
  }

  protected setPageSize(value: string): void {
    this.query.update((q) => ({ ...q, pageSize: Number(value), page: 1 }));
  }

  protected goToPage(page: number): void {
    this.query.update((q) => ({ ...q, page }));
  }

  protected step(delta: number): void {
    this.query.update((q) => ({ ...q, page: (q.page ?? 1) + delta }));
  }

  protected open(company: Company): void {
    void this._router.navigate(['/admin/perusahaan', company.id]);
  }

  protected reload(): void {
    this.page.reload();
  }
}

function isoDate(value: string | null | undefined): string {
  return /^\d{4}-\d{2}-\d{2}/.exec(value ?? '')?.[0] ?? '—';
}
