import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import type { PaginationMeta } from '@shared/models/paged-response';

@Component({
  selector: 'app-bc20-table-pager',
  imports: [HlmButtonImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-2.5 px-4 py-[11px] text-[12px] text-[var(--text-3)]">
      <span>Menampilkan {{ shown() }} dari {{ meta().totalCount }} baris</span>
      <div class="flex-1"></div>
      <div class="flex gap-1">
        <button
          type="button"
          hlmBtn
          variant="outline"
          size="icon-sm"
          aria-label="Halaman sebelumnya"
          [disabled]="!canPrev()"
          (click)="pageChange.emit(meta().page - 1)"
          class="h-7 w-7 rounded-md"
        >
          ‹
        </button>
        <span
          class="grid h-7 min-w-7 place-items-center rounded-md bg-(--brand) px-2 font-mono text-(--on-brand)"
          >{{ meta().page }}</span
        >
        <button
          type="button"
          hlmBtn
          variant="outline"
          size="icon-sm"
          aria-label="Halaman berikutnya"
          [disabled]="!canNext()"
          (click)="pageChange.emit(meta().page + 1)"
          class="h-7 w-7 rounded-md"
        >
          ›
        </button>
      </div>
    </div>
  `,
})
export class Bc20TablePager {
  readonly meta = input.required<PaginationMeta>();
  readonly shown = input.required<number>();

  readonly pageChange = output<number>();

  protected readonly canPrev = computed(() => this.meta().page > 1);
  protected readonly canNext = computed(() => this.meta().page < this.meta().totalPages);
}
