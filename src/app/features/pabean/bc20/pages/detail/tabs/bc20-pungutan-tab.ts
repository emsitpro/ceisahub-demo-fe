import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Bc20DetailResponse } from '@api/models/bc-20-detail-response';
import { formatAmount } from '@shared/format/format';
import { sum } from '../../../models/bc20-fields';
import { PUNGUTAN_FASILITAS, pungutanRows } from '../../../models/bc20-pungutan';

@Component({
  selector: 'app-bc20-pungutan-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bc20-pungutan-tab.html',
})
export class Bc20PungutanTab {
  readonly doc = input.required<Bc20DetailResponse>();

  protected readonly formatAmount = formatAmount;
  protected readonly fasilitas = PUNGUTAN_FASILITAS;

  protected readonly rows = computed(() => pungutanRows(this.doc().pungutans));

  protected readonly ringkasan = computed(() => {
    const doc = this.doc();
    const dibayar = this.rows().at(-1)?.values[0] ?? 0;

    return [
      {
        label: 'Nilai pabean',
        value: formatAmount(doc.totalCifRupiah ?? 0),
        strong: false,
      },
      {
        label: 'Freight + asuransi',
        value: formatAmount(sum([doc.freight, doc.asuransi])),
        strong: false,
      },
      { label: 'Jumlah barang', value: `${doc.jmlBarang ?? 0} baris`, strong: false },
      { label: 'Total pungutan', value: formatAmount(dibayar), strong: true },
    ];
  });
}
