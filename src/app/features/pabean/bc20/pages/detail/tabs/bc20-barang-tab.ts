import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import type { Bc20DetailItemResponse } from '@api/models/bc-20-detail-item-response';
import { EMPTY, formatAmount, formatQuantity } from '@shared/format/format';
import { Bc20Api } from '../../../data/bc20.api';
import { Bc20TablePager } from '../bc20-table-pager';

@Component({
  selector: 'app-bc20-barang-tab',
  imports: [HlmButtonImports, HlmSpinner, Bc20TablePager],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bc20-barang-tab.html',
})
export class Bc20BarangTab {
  private readonly _api = inject(Bc20Api);

  readonly nomorAju = input.required<string>();

  protected readonly formatAmount = formatAmount;
  protected readonly formatQuantity = formatQuantity;
  protected readonly EMPTY = EMPTY;

  protected readonly page = signal(1);

  protected readonly rows = rxResource({
    params: () => ({ nomorAju: this.nomorAju(), page: this.page() }),
    stream: ({ params }) =>
      this._api.children<Bc20DetailItemResponse>(params.nomorAju, 'details', params.page),
  });
}
