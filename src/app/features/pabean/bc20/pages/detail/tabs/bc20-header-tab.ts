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
import type { Bc20DetailResponse } from '@api/models/bc-20-detail-response';
import type { UpdateBc20HeaderRequest } from '@api/models/update-bc-20-header-request';
import { Bc20EditSession } from '../../../data/bc20-edit-session';
import { sectionForm } from '../../../data/bc20-section-form';
import { type DetailCard, date, field, text } from '../../../models/bc20-fields';
import { Bc20FieldCards } from './bc20-field-cards';

@Component({
  selector: 'app-bc20-header-tab',
  imports: [Bc20FieldCards],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-bc20-field-cards [cards]="cards()" [form]="form" />`,
})
export class Bc20HeaderTab {
  private readonly _fb = inject(FormBuilder);
  private readonly _session = inject(Bc20EditSession);

  readonly doc = input.required<Bc20DetailResponse>();
  readonly saved = output<void>();

  protected readonly form = this._fb.nonNullable.group({
    kodePelTujuan: ['', [Validators.required, Validators.maxLength(6)]],
    kodeKantor: ['', [Validators.required, Validators.maxLength(6)]],
    kodeJenisPib: ['', [Validators.required]],
    kodeJenisImpor: ['', [Validators.required, Validators.maxLength(2)]],
    kodeCaraBayar: ['', [Validators.required, Validators.maxLength(2)]],
  });

  private readonly _section = sectionForm<UpdateBc20HeaderRequest>({
    doc: this.doc,
    editable: this._session.editable,
    path: 'header',
    form: this.form,
    patch: (doc) =>
      this.form.patchValue(
        {
          kodePelTujuan: doc.kodePelTujuan ?? '',
          kodeKantor: doc.kodeKantor ?? '',
          kodeJenisPib: doc.kodeJenisPib == null ? '' : String(doc.kodeJenisPib),
          kodeJenisImpor: doc.kodeJenisImpor ?? '',
          kodeCaraBayar: doc.kodeCaraBayar ?? '',
        },
        { emitEvent: false },
      ),
    body: () => {
      const value = this.form.getRawValue();
      return {
        kodePelTujuan: value.kodePelTujuan,
        kodeKantor: value.kodeKantor,
        kodeJenisPib: value.kodeJenisPib === '' ? null : Number(value.kodeJenisPib),
        kodeJenisImpor: value.kodeJenisImpor,
        kodeCaraBayar: value.kodeCaraBayar,
      };
    },
    saved: () => this.saved.emit(),
  });

  protected readonly cards = computed<DetailCard[]>(() => {
    const doc = this.doc();

    return [
      {
        title: 'Pengajuan',
        fields: [text('Nomor Aju', doc.nomorAju, true), date('Tanggal Pengajuan', doc.tglAju)],
      },
      {
        title: 'Kantor Pabean',
        fields: [
          field('Pelabuhan Tujuan', 'kodePelTujuan', {
            required: true,
            mono: true,
            placeholder: 'Kode pelabuhan tujuan',
          }),
          field('Kantor Pabean', 'kodeKantor', {
            required: true,
            mono: true,
            placeholder: 'Kode kantor pabean',
          }),
        ],
      },
      {
        title: 'Keterangan Lain',
        fields: [
          field('Jenis PIB', 'kodeJenisPib', {
            required: true,
            mono: true,
            kind: 'number',
            placeholder: '1',
          }),
          field('Jenis Impor', 'kodeJenisImpor', {
            required: true,
            mono: true,
            placeholder: '1',
          }),
          field('Cara Bayar', 'kodeCaraBayar', {
            required: true,
            mono: true,
            placeholder: '1',
          }),
        ],
      },
    ];
  });

  constructor() {
    this._session.register(this._section);
    inject(DestroyRef).onDestroy(() => this._session.clear(this._section));
  }
}
