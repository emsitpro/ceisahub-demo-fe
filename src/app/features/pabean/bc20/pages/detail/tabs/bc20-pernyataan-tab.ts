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
import type { UpdateBc20PernyataanRequest } from '@api/models/update-bc-20-pernyataan-request';
import { Bc20EditSession } from '../../../data/bc20-edit-session';
import { sectionForm } from '../../../data/bc20-section-form';
import { type DetailCard, field, isoDateInput, text } from '../../../models/bc20-fields';
import { Bc20FieldCards } from './bc20-field-cards';

@Component({
  selector: 'app-bc20-pernyataan-tab',
  imports: [Bc20FieldCards],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-bc20-field-cards [cards]="cards()" [form]="form" />`,
})
export class Bc20PernyataanTab {
  private readonly _fb = inject(FormBuilder);
  private readonly _session = inject(Bc20EditSession);

  readonly doc = input.required<Bc20DetailResponse>();
  readonly saved = output<void>();

  protected readonly form = this._fb.nonNullable.group({
    kotaTtd: ['', [Validators.required, Validators.maxLength(50)]],
    tglTtd: ['', [Validators.required]],
    namaTtd: ['', [Validators.required, Validators.maxLength(100)]],
    jabatanTtd: ['', [Validators.required, Validators.maxLength(100)]],
  });

  private readonly _section = sectionForm<UpdateBc20PernyataanRequest>({
    doc: this.doc,
    editable: this._session.editable,
    path: 'declaration',
    form: this.form,
    patch: (doc) =>
      this.form.patchValue(
        {
          kotaTtd: doc.kotaTtd ?? '',
          tglTtd: isoDateInput(doc.tglTtd),
          namaTtd: doc.namaTtd ?? '',
          jabatanTtd: doc.jabatanTtd ?? '',
        },
        { emitEvent: false },
      ),
    body: () => this.form.getRawValue(),
    saved: () => this.saved.emit(),
  });

  protected readonly cards = computed<DetailCard[]>(() => [
    {
      title: 'Tempat & Tanggal',
      fields: [
        field('Tempat', 'kotaTtd', { required: true, placeholder: 'Kota penandatanganan' }),
        field('Tanggal', 'tglTtd', { required: true, mono: true, kind: 'date' }),
      ],
    },
    {
      title: 'Nama & Jabatan',
      fields: [
        field('Nama', 'namaTtd', { required: true, placeholder: 'Nama penanda tangan' }),
        field('Jabatan', 'jabatanTtd', { required: true, placeholder: 'Jabatan penanda tangan' }),
      ],
    },
    {
      title: 'Pernyataan',
      fields: [text('Pernyataan', 'Saya menyatakan bertanggung jawab atas kebenaran data.')],
    },
  ]);

  constructor() {
    this._session.register(this._section);
    inject(DestroyRef).onDestroy(() => this._session.clear(this._section));
  }
}
