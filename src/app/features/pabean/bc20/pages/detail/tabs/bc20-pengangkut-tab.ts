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
import type { UpdateBc20PengangkutRequest } from '@api/models/update-bc-20-pengangkut-request';
import { Bc20EditSession } from '../../../data/bc20-edit-session';
import { sectionForm } from '../../../data/bc20-section-form';
import { type DetailCard, field, isoDateInput, text } from '../../../models/bc20-fields';
import { Bc20FieldCards } from './bc20-field-cards';

const NOT_RETURNED = 'tidak dikembalikan API';

@Component({
  selector: 'app-bc20-pengangkut-tab',
  imports: [Bc20FieldCards],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-bc20-field-cards [cards]="cards()" [form]="form" />`,
})
export class Bc20PengangkutTab {
  private readonly _fb = inject(FormBuilder);
  private readonly _session = inject(Bc20EditSession);

  readonly doc = input.required<Bc20DetailResponse>();
  readonly saved = output<void>();

  protected readonly form = this._fb.nonNullable.group({
    nomorBc11: ['', [Validators.maxLength(20)]],
    tglBc11: [''],
    posBc11: ['', [Validators.maxLength(10)]],
    subPosBc11: ['', [Validators.maxLength(10)]],

    kodeCaraAngkut: ['', [Validators.required, Validators.maxLength(2)]],
    namaPengangkut: ['', [Validators.required, Validators.maxLength(100)]],
    nomorPengangkut: ['', [Validators.required, Validators.maxLength(20)]],
    kodeBenderaPengangkut: ['', [Validators.required, Validators.maxLength(2)]],
    tglTiba: ['', [Validators.required]],

    kodePelMuat: ['', [Validators.required, Validators.maxLength(6)]],
    kodePelTransit: ['', [Validators.maxLength(6)]],
  });

  private readonly _section = sectionForm<UpdateBc20PengangkutRequest>({
    doc: this.doc,
    editable: this._session.editable,
    path: 'carrier',
    form: this.form,
    patch: (doc) =>
      this.form.patchValue(
        {
          nomorBc11: doc.nomorBc11 ?? '',
          tglBc11: isoDateInput(doc.tglBc11),
          posBc11: doc.posBc11 ?? '',
          namaPengangkut: doc.namaPengangkut ?? '',
          nomorPengangkut: doc.nomorPengangkut ?? '',
          kodeBenderaPengangkut: doc.kodeBenderaPengangkut ?? '',
          tglTiba: isoDateInput(doc.tglTiba),
          kodePelMuat: doc.kodePelMuat ?? '',
          kodePelTransit: doc.kodePelTransit ?? '',
        },
        { emitEvent: false },
      ),
    body: () => this.form.getRawValue(),
    saved: () => this.saved.emit(),
  });

  protected readonly cards = computed<DetailCard[]>(() => {
    const doc = this.doc();

    return [
      {
        title: 'BC 1.1',
        fields: [
          text('Nomor Tutup PU', doc.kodeTutupPu, true),
          field('Nomor BC 1.1', 'nomorBc11', { mono: true }),
          field('Tanggal BC 1.1', 'tglBc11', { mono: true, kind: 'date' }),
          field('Nomor Pos', 'posBc11', { mono: true }),
          field('Nomor Sub Pos', 'subPosBc11', {
            mono: true,
            placeholder: 'Sub pos',
            hint: NOT_RETURNED,
          }),
        ],
      },
      {
        title: 'Pengangkutan',
        fields: [
          field('Cara Pengangkutan', 'kodeCaraAngkut', {
            required: true,
            mono: true,
            hint: NOT_RETURNED,
          }),
          field('Nama Sarana Angkut', 'namaPengangkut', {
            required: true,
            placeholder: 'Nama sarana pengangkut',
          }),
          field('Nomor Voy / Flight', 'nomorPengangkut', {
            required: true,
            mono: true,
            placeholder: 'Nomor voy/flight',
          }),
          field('Bendera', 'kodeBenderaPengangkut', { required: true, mono: true }),
          field('Perkiraan Tanggal Tiba', 'tglTiba', {
            required: true,
            mono: true,
            kind: 'date',
          }),
        ],
      },
      {
        title: 'Pelabuhan & Tempat Penimbunan',
        fields: [
          field('Pelabuhan Muat', 'kodePelMuat', { required: true, mono: true }),
          field('Pelabuhan Transit', 'kodePelTransit', {
            mono: true,
            placeholder: 'Tidak ada transit',
          }),
          text('Pelabuhan Tujuan', doc.kodePelTujuan, true),
          text('Tempat Penimbunan', doc.kodeTps, true),
        ],
      },
    ];
  });

  constructor() {
    this._session.register(this._section);
    inject(DestroyRef).onDestroy(() => this._session.clear(this._section));
  }
}
