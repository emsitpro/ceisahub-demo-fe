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
import type { UpdateBc20EntitasRequest } from '@api/models/update-bc-20-entitas-request';
import { Bc20EditSession } from '../../../data/bc20-edit-session';
import { sectionForm } from '../../../data/bc20-section-form';
import { type DetailCard, field } from '../../../models/bc20-fields';
import { Bc20FieldCards } from './bc20-field-cards';

const NOT_RETURNED = 'tidak dikembalikan API';

@Component({
  selector: 'app-bc20-entitas-tab',
  imports: [Bc20FieldCards],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-bc20-field-cards [cards]="cards()" [form]="form" />`,
})
export class Bc20EntitasTab {
  private readonly _fb = inject(FormBuilder);
  private readonly _session = inject(Bc20EditSession);

  readonly doc = input.required<Bc20DetailResponse>();
  readonly saved = output<void>();

  protected readonly form = this._fb.nonNullable.group({
    nomorIdentitasImportir: ['', [Validators.required, Validators.maxLength(30)]],
    nitkuImportir: ['', [Validators.maxLength(30)]],
    namaImportir: ['', [Validators.required, Validators.maxLength(100)]],
    alamatImportir: ['', [Validators.required, Validators.maxLength(200)]],
    kodeApiImportir: ['', [Validators.maxLength(10)]],
    statusImportir: ['', [Validators.maxLength(10)]],

    nomorIdentitasPemilik: ['', [Validators.required, Validators.maxLength(30)]],
    namaPemilik: ['', [Validators.required, Validators.maxLength(100)]],
    alamatPemilik: ['', [Validators.required, Validators.maxLength(200)]],
    kodeAfiliasIPemilik: ['', [Validators.maxLength(10)]],

    namaPengirim: ['', [Validators.required, Validators.maxLength(100)]],
    alamatPengirim: ['', [Validators.required, Validators.maxLength(200)]],
    kodeNegaraPengirim: ['', [Validators.required, Validators.maxLength(2)]],

    namaPenjual: ['', [Validators.required, Validators.maxLength(100)]],
    alamatPenjual: ['', [Validators.required, Validators.maxLength(200)]],
    kodeNegaraPenjual: ['', [Validators.required, Validators.maxLength(2)]],

    nomorIdentitasPemusatan: ['', [Validators.maxLength(30)]],
    nitkuPemusatan: ['', [Validators.maxLength(30)]],
    namaPemusatan: ['', [Validators.maxLength(100)]],
    alamatPemusatan: ['', [Validators.maxLength(200)]],
  });

  private readonly _section = sectionForm<UpdateBc20EntitasRequest>({
    doc: this.doc,
    editable: this._session.editable,
    path: 'entities',
    form: this.form,
    patch: (doc) =>
      this.form.patchValue(
        {
          nomorIdentitasImportir: doc.nomorIdentitasImportir ?? '',
          namaImportir: doc.namaImportir ?? '',
          alamatImportir: doc.alamatImportir ?? '',
          statusImportir: doc.statusImportir ?? '',
          nomorIdentitasPemilik: doc.nomorIdentitasPemilik ?? '',
          namaPemilik: doc.namaPemilik ?? '',
          alamatPemilik: doc.alamatPemilik ?? '',
          namaPengirim: doc.namaPengirim ?? '',
          kodeNegaraPengirim: doc.kodeNegaraPengirim ?? '',
          namaPenjual: doc.namaPenjual ?? '',
          kodeNegaraPenjual: doc.kodeNegaraPenjual ?? '',
        },
        { emitEvent: false },
      ),
    body: () => this.form.getRawValue(),
    saved: () => this.saved.emit(),
  });

  protected readonly cards = computed<DetailCard[]>(() => [
    {
      title: 'Importir',
      fields: [
        field('Nomor Identitas', 'nomorIdentitasImportir', { required: true, mono: true }),
        field('NITKU', 'nitkuImportir', { mono: true, hint: NOT_RETURNED }),
        field('Nama', 'namaImportir', { required: true }),
        field('Alamat', 'alamatImportir', { required: true, placeholder: 'Alamat importir' }),
        field('API / NIB', 'kodeApiImportir', { hint: NOT_RETURNED }),
        field('Status', 'statusImportir'),
      ],
    },
    {
      title: 'Pemilik Barang',
      fields: [
        field('Nomor Identitas', 'nomorIdentitasPemilik', { required: true, mono: true }),
        field('Nama', 'namaPemilik', { required: true }),
        field('Alamat', 'alamatPemilik', { required: true, placeholder: 'Alamat pemilik barang' }),
        field('Afiliasi', 'kodeAfiliasIPemilik', { hint: NOT_RETURNED }),
      ],
    },
    {
      title: 'Pengirim',
      fields: [
        field('Nama', 'namaPengirim', { required: true, placeholder: 'Nama pengirim' }),
        field('Alamat', 'alamatPengirim', {
          required: true,
          placeholder: 'Alamat pengirim',
          hint: NOT_RETURNED,
        }),
        field('Negara', 'kodeNegaraPengirim', { required: true, mono: true }),
      ],
    },
    {
      title: 'Penjual',
      fields: [
        field('Nama', 'namaPenjual', { required: true }),
        field('Alamat', 'alamatPenjual', {
          required: true,
          placeholder: 'Alamat penjual',
          hint: NOT_RETURNED,
        }),
        field('Negara', 'kodeNegaraPenjual', { required: true, mono: true }),
      ],
    },
    {
      title: 'NPWP Pemusatan',
      fields: [
        field('Nomor Identitas', 'nomorIdentitasPemusatan', { mono: true, hint: NOT_RETURNED }),
        field('NITKU', 'nitkuPemusatan', { mono: true, hint: NOT_RETURNED }),
        field('Nama', 'namaPemusatan', { hint: NOT_RETURNED }),
        field('Alamat', 'alamatPemusatan', { hint: NOT_RETURNED }),
      ],
    },
  ]);

  constructor() {
    this._session.register(this._section);
    inject(DestroyRef).onDestroy(() => this._session.clear(this._section));
  }
}
