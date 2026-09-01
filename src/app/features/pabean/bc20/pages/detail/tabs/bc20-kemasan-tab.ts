import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import type { Bc20KemasanResponse } from '@api/models/bc-20-kemasan-response';
import type { Bc20KontainerResponse } from '@api/models/bc-20-kontainer-response';
import { EMPTY, formatQuantity } from '@shared/format/format';
import { Bc20Api } from '../../../data/bc20.api';
import { Bc20TablePager } from '../bc20-table-pager';

@Component({
  selector: 'app-bc20-kemasan-tab',
  imports: [HlmButtonImports, HlmSpinner, Bc20TablePager],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bc20-kemasan-tab.html',
})
export class Bc20KemasanTab {
  private readonly _api = inject(Bc20Api);

  readonly nomorAju = input.required<string>();

  protected readonly formatQuantity = formatQuantity;
  protected readonly EMPTY = EMPTY;

  protected readonly kemasanPage = signal(1);
  protected readonly kontainerPage = signal(1);

  protected readonly kemasans = rxResource({
    params: () => ({ nomorAju: this.nomorAju(), page: this.kemasanPage() }),
    stream: ({ params }) =>
      this._api.children<Bc20KemasanResponse>(params.nomorAju, 'packagings', params.page),
  });

  protected readonly kontainers = rxResource({
    params: () => ({ nomorAju: this.nomorAju(), page: this.kontainerPage() }),
    stream: ({ params }) =>
      this._api.children<Bc20KontainerResponse>(params.nomorAju, 'containers', params.page),
  });
}
