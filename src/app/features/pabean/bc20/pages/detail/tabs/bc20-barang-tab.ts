import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import type { Bc20DetailItemResponse } from '@api/models/bc-20-detail-item-response';
import { EMPTY, formatAmount, formatQuantity } from '@shared/format/format';
import { notifyError, notifySuccess } from '@shared/ui/notify';
import { Bc20Api } from '../../../data/bc20.api';
import { Bc20EditSession } from '../../../data/bc20-edit-session';
import { Bc20TablePager } from '../bc20-table-pager';

@Component({
  selector: 'app-bc20-barang-tab',
  imports: [HlmButtonImports, HlmSpinner, Bc20TablePager],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bc20-barang-tab.html',
})
export class Bc20BarangTab {
  private readonly _api = inject(Bc20Api);
  private readonly _router = inject(Router);

  protected readonly session = inject(Bc20EditSession);

  readonly nomorAju = input.required<string>();

  protected readonly formatAmount = formatAmount;
  protected readonly formatQuantity = formatQuantity;
  protected readonly EMPTY = EMPTY;

  protected readonly page = signal(1);
  protected readonly deleting = signal<number | null>(null);

  protected readonly rows = rxResource({
    params: () => ({ nomorAju: this.nomorAju(), page: this.page() }),
    stream: ({ params }) =>
      this._api.children<Bc20DetailItemResponse>(params.nomorAju, 'details', params.page),
  });

  protected add(): void {
    void this._router.navigate(['/pabean/bc20', this.nomorAju(), 'barang']);
  }

  protected open(seri: number | null | undefined): void {
    if (seri == null) return;
    void this._router.navigate(['/pabean/bc20', this.nomorAju(), 'barang', seri]);
  }

  protected remove(row: Bc20DetailItemResponse): void {
    const seri = row.seriBarang;
    if (seri == null || this.deleting() !== null) return;

    const uraian = row.uraianBarang?.trim() ? ` — ${row.uraianBarang}` : '';
    if (!confirm(`Hapus barang #${seri}${uraian}?`)) return;

    this.deleting.set(seri);

    this._api.deleteBarang(this.nomorAju(), seri).subscribe({
      next: () => {
        this.deleting.set(null);
        notifySuccess('Barang dihapus.');
        this.rows.reload();
      },
      error: (error: unknown) => {
        this.deleting.set(null);
        notifyError(error, 'Gagal menghapus barang.');
      },
    });
  }
}
