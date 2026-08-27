import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideListFilter, lucidePlus, lucideUpload } from '@ng-icons/lucide';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { problemMessage } from '@shared/validation/problem';
import { formatAmount, formatDate } from '@shared/format/format';
import { Bc20Api } from '../../data/bc20.api';
import { Bc20ListState } from '../../data/bc20-list-state';
import { bc20StatusLabel } from '../../models/bc20-status';
import {
  activeFilterCount,
  bc20FilterToQuery,
  bc20QueryToFilter,
  type Bc20Filter,
} from '../../models/bc20-filter';
import { Bc20FilterDialog } from './bc20-filter-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-bc20-list',
  imports: [NgIcon, HlmSpinner, HlmEmptyImports, Bc20FilterDialog, HlmButtonImports],
  viewProviders: [provideIcons({ lucideListFilter, lucideUpload, lucideDownload, lucidePlus })],
  templateUrl: './bc20-list.html',
})
export class Bc20List {
  private readonly _api = inject(Bc20Api);
  private readonly _router = inject(Router);

  protected readonly formatAmount = formatAmount;
  protected readonly formatDate = formatDate;
  protected readonly statusLabel = bc20StatusLabel;

  protected readonly query = inject(Bc20ListState).query;

  protected readonly page = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this._api.list(params),
  });

  protected readonly rows = computed(() => this.page.value()?.data ?? []);
  protected readonly meta = computed(() => this.page.value()?.meta);
  protected readonly errorMessage = computed(() => {
    const error = this.page.error();
    return error ? problemMessage(error, 'Gagal memuat daftar dokumen.') : null;
  });

  protected readonly rangeLabel = computed(() => {
    const meta = this.meta();
    if (!meta) return '';
    return `${this.rows().length} dari ${meta.totalCount}`;
  });

  protected readonly canPrev = computed(() => (this.meta()?.page ?? 1) > 1);
  protected readonly canNext = computed(() => {
    const meta = this.meta();
    return meta ? meta.page < meta.totalPages : false;
  });

  protected readonly filterOpen = signal(false);
  
  protected readonly filter = computed(() => bc20QueryToFilter(this.query()));

  protected readonly activeFilters = computed(() => activeFilterCount(this.query()));

  protected reload(): void {
    this.page.reload();
  }

  protected openUpload(): void {
    void this._router.navigate(['/pabean/bc20/upload']);
  }

  protected open(nomorAju: string): void {
    void this._router.navigate(['/pabean/bc20', nomorAju]);
  }

  protected goToPage(delta: number): void {
    this.query.update((q) => ({ ...q, page: (q.page ?? 1) + delta }));
  }

  protected setPageSize(value: string): void {
    this.query.update((q) => ({ ...q, pageSize: Number(value), page: 1 }));
  }

  protected applyFilter(filter: Bc20Filter): void {
    this.query.update((q) => ({ ...q, ...bc20FilterToQuery(filter), page: 1 }));
  }
}
