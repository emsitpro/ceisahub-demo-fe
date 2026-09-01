import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { signal } from '@angular/core';
import type { Bc20DetailResponse } from '@api/models/bc-20-detail-response';
import type { UpdateBc20TransaksiRequest } from '@api/models/update-bc-20-transaksi-request';
import { EMPTY } from '@shared/format/format';
import { Bc20EditSession } from '../../../data/bc20-edit-session';
import { sectionForm } from '../../../data/bc20-section-form';
import { type DetailCard, amount, field, quantity, unavailable } from '../../../models/bc20-fields';
import { Bc20CostComponentDialog } from './bc20-cost-component-dialog';
import { Bc20FieldCards } from './bc20-field-cards';

const NOT_RETURNED = 'tidak dikembalikan API';

function num(value: string): number | null {
  return value === '' ? null : Number(value);
}

@Component({
  selector: 'app-bc20-transaksi-tab',
  imports: [Bc20FieldCards, Bc20CostComponentDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-bc20-field-cards [cards]="cards()" [form]="form" (actionClick)="openCostComponent()" />
    <app-bc20-cost-component-dialog
      [(open)]="costComponentOpen"
      [nomorAju]="doc().nomorAju ?? ''"
      [editable]="_session.editable()"
      [vd]="doc().totalNilaiVd ?? 0"
      [valuta]="doc().kodeValuta ?? ''"
      (saved)="saved.emit()"
    />
  `,
})
export class Bc20TransaksiTab {
  private readonly _fb = inject(FormBuilder);
  protected readonly _session = inject(Bc20EditSession);

  readonly doc = input.required<Bc20DetailResponse>();
  readonly saved = output<void>();

  protected readonly costComponentOpen = signal(false);

  protected readonly form = this._fb.nonNullable.group({
    kodeValuta: ['', [Validators.required, Validators.maxLength(3)]],
    ndpbm: [''],
    nilaiIncoterm: ['', [Validators.required]],

    biayaTambahan: [''],
    biayaPengurang: [''],
    freight: [''],
    asuransi: ['', [Validators.required]],
    vd: [''],

    brutto: ['', [Validators.required]],
    basisPerhitungan: ['', [Validators.maxLength(10)]],
  });

  private readonly _section = sectionForm<UpdateBc20TransaksiRequest>({
    doc: this.doc,
    editable: this._session.editable,
    path: 'transaction',
    form: this.form,
    patch: (doc) =>
      this.form.patchValue(
        {
          kodeValuta: doc.kodeValuta ?? '',
          ndpbm: doc.ndpbm == null ? '' : String(doc.ndpbm),
          nilaiIncoterm: doc.nilaiIncoterm == null ? '' : String(doc.nilaiIncoterm),
          freight: doc.freight == null ? '' : String(doc.freight),
          asuransi: doc.asuransi == null ? '' : String(doc.asuransi),
          brutto: doc.brutto == null ? '' : String(doc.brutto),
        },
        { emitEvent: false },
      ),
    body: () => {
      const value = this.form.getRawValue();
      return {
        kodeValuta: value.kodeValuta,
        ndpbm: num(value.ndpbm),
        nilaiIncoterm: num(value.nilaiIncoterm),
        biayaTambahan: num(value.biayaTambahan),
        biayaPengurang: num(value.biayaPengurang),
        freight: num(value.freight),
        asuransi: num(value.asuransi),
        vd: num(value.vd),
        brutto: num(value.brutto),
        basisPerhitungan: value.basisPerhitungan,
      };
    },
    saved: () => this.saved.emit(),
  });

  protected readonly cards = computed<DetailCard[]>(() => {
    const doc = this.doc();
    const valuta = doc.kodeValuta?.trim() || EMPTY;

    return [
      {
        title: 'Harga',
        action: 'Informasi Komponen Biaya',
        fields: [
          field('Valuta', 'kodeValuta', { required: true, mono: true }),
          field('NDPBM', 'ndpbm', { mono: true, kind: 'number', hint: 'kurs otomatis' }),
          unavailable('Jenis Transaksi'),
          field(`Harga Barang (${valuta})`, 'nilaiIncoterm', {
            required: true,
            mono: true,
            kind: 'number',
          }),
          amount('Nilai Pabean (IDR)', doc.totalCifRupiah),
        ],
      },
      {
        title: 'Harga Lainnya',
        fields: [
          field('Biaya Penambah', 'biayaTambahan', {
            mono: true,
            kind: 'number',
            hint: NOT_RETURNED,
          }),
          field('Biaya Pengurang', 'biayaPengurang', {
            mono: true,
            kind: 'number',
            hint: NOT_RETURNED,
          }),
          field('Freight', 'freight', { mono: true, kind: 'number' }),
          field('Asuransi (LN)', 'asuransi', { required: true, mono: true, kind: 'number' }),
          field('Voluntary Declaration', 'vd', {
            mono: true,
            kind: 'number',
            hint: NOT_RETURNED,
          }),
        ],
      },
      {
        title: 'Berat',
        fields: [
          field('Berat Kotor (KGM)', 'brutto', { required: true, mono: true, kind: 'number' }),
          quantity('Berat Bersih (KGM)', doc.netto),
          field('Dasar Proporsi Freight', 'basisPerhitungan', { hint: NOT_RETURNED }),
        ],
      },
    ];
  });

  protected openCostComponent(): void {
    this.costComponentOpen.set(true);
  }

  constructor() {
    this._session.register(this._section);
    inject(DestroyRef).onDestroy(() => this._session.clear(this._section));
  }
}
