import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import type { Bc20DokumenResponse } from '@api/models/bc-20-dokumen-response';
import { EMPTY, formatDate } from '@shared/format/format';
import { Bc20Api } from '../../../data/bc20.api';
import { Bc20TablePager } from '../bc20-table-pager';

@Component({
  selector: 'app-bc20-dokumen-tab',
  imports: [HlmButtonImports, HlmSpinner, Bc20TablePager],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bc20-dokumen-tab.html',
})
export class Bc20DokumenTab {
  private readonly _api = inject(Bc20Api);

  readonly nomorAju = input.required<string>();

  protected readonly formatDate = formatDate;
  protected readonly EMPTY = EMPTY;

  protected readonly page = signal(1);

  protected readonly rows = rxResource({
    params: () => ({ nomorAju: this.nomorAju(), page: this.page() }),
    stream: ({ params }) =>
      this._api.children<Bc20DokumenResponse>(params.nomorAju, 'documents', params.page),
  });
}
