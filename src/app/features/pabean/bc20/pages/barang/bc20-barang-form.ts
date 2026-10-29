import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { map, of } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { HlmTextarea } from '@spartan-ng/helm/textarea';
import type { Bc20DetailItemResponse } from '@api/models/bc-20-detail-item-response';
import type { Bc20BarangRequest } from '@api/models/bc-20-barang-request';
import type { ReferenceCodeResponse } from '@api/models/reference-code-response';
import { EMPTY, formatAmount, formatQuantity } from '@shared/format/format';
import { notifyError, notifySuccess } from '@shared/ui/notify';
import { problemMessage } from '@shared/validation/problem';
import { applyServerErrors, clearServerErrors } from '@shared/validation/server-errors';
import { Bc20Api } from '../../data/bc20.api';
import { BARANG_SECTIONS, barangLevies } from '../../models/bc20-barang';
import { isBc20Editable } from '../../models/bc20-status';

const METODE_UTAMA = 'METODE 1';

function num(value: string): number | null {
  return value === '' ? null : Number(value);
}

function code(value: string): string | null {
  return value === '' ? null : value;
}

function referenceLabel(options: ReferenceCodeResponse[] | undefined, value: string): string {
  if (!value) return EMPTY;
  const match = options?.find((option) => option.code === value);
  return match?.name ? `${match.code} — ${match.name}` : value;
}

@Component({
  selector: 'app-bc20-barang-form',
  imports: [
    ReactiveFormsModule,
    HlmButtonImports,
    HlmInput,
    HlmSelectImports,
    HlmSpinner,
    HlmTextarea,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bc20-barang-form.html',
})
export class Bc20BarangForm {
  private readonly _api = inject(Bc20Api);
  private readonly _router = inject(Router);
  private readonly _fb = inject(FormBuilder);

  readonly nomorAju = input.required<string>();
  readonly seri = input<string>();

  protected readonly seriNumber = computed(() => {
    const value = this.seri();
    return value === undefined ? null : Number(value);
  });

  protected readonly sections = BARANG_SECTIONS;
  protected readonly formatAmount = formatAmount;
  protected readonly formatQuantity = formatQuantity;
  protected readonly EMPTY = EMPTY;

  protected readonly tarifRows = [
    { code: 'BM', jenis: 'kodeTarifBm', tarif: 'tarifBm', fasilitas: 'kdFasBm', persen: 'fasBm' },
    { code: 'PPN', jenis: null, tarif: 'tarifPpn', fasilitas: 'kdFasPpn', persen: 'fasPpn' },
    { code: 'PPh', jenis: null, tarif: 'tarifPph', fasilitas: 'kdFasPph', persen: 'fasPph' },
  ] as const;

  protected readonly doc = rxResource({
    params: () => this.nomorAju(),
    stream: ({ params }) => this._api.detail(params),
  });

  protected readonly item = rxResource({
    params: () => ({ nomorAju: this.nomorAju(), seri: this.seriNumber() }),
    stream: ({ params }) =>
      params.seri === null
        ? of(undefined)
        : this._api.barang(params.nomorAju, params.seri).pipe(map((value) => value.barang)),
  });

  protected readonly docValue = computed(() => (this.doc.hasValue() ? this.doc.value() : undefined));

  protected readonly barang = computed(() =>
    this.item.hasValue() ? this.item.value() : undefined,
  );

  protected readonly editable = computed(() => isBc20Editable(this.docValue()?.status));

  protected readonly loading = computed(() => this.doc.isLoading() || this.item.isLoading());

  protected readonly errorMessage = computed(() => {
    const error = this.doc.error() ?? this.item.error();
    return error ? problemMessage(error, 'Gagal memuat barang.') : null;
  });

  protected readonly saving = signal(false);

  protected readonly form = this._fb.nonNullable.group({
    noHs: ['', [Validators.required, Validators.maxLength(10)]],
    uraianBarang: ['', [Validators.required]],
    merk: [''],
    tipe: [''],
    flagBarangBaru: [''],
    kdNegaraAsal: ['', [Validators.maxLength(2)]],
    qty: [''],
    kodeSatuan: ['', [Validators.maxLength(5)]],
    nilaiBarang: [''],
    mtdPenentuanNilai: [''],
    statePerbedaanHarga: [''],
    alasanPenentuanNilai: [''],
    kodeTarifBm: [''],
    tarifBm: [''],
    tarifPpn: [''],
    tarifPph: [''],
    kdFasBm: [''],
    kdFasPpn: [''],
    kdFasPph: [''],
    fasBm: [''],
    fasPpn: [''],
    fasPph: [''],
  });

  private readonly _value = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  protected readonly showAlasan = computed(() => {
    const metode = this._value().mtdPenentuanNilai;
    return metode !== '' && metode !== METODE_UTAMA;
  });

  protected readonly levies = computed(() => {
    const value = this._value();
    return barangLevies(this.barang()?.cifRupiah, {
      bm: num(value.tarifBm),
      ppn: num(value.tarifPpn),
      pph: num(value.tarifPph),
    });
  });

  protected readonly estimasi = computed(() => {
    const value = this._value();
    const levies = this.levies();

    return [
      { label: 'Nilai pabean', value: levies.nilaiPabean, total: false },
      { label: `BM ${formatQuantity(num(value.tarifBm) ?? 0)}%`, value: levies.bm, total: false },
      { label: `PPN ${formatQuantity(num(value.tarifPpn) ?? 0)}%`, value: levies.ppn, total: false },
      { label: `PPh ${formatQuantity(num(value.tarifPph) ?? 0)}%`, value: levies.pph, total: false },
      { label: 'Total', value: levies.total, total: true },
    ];
  });

  protected readonly nilaiCalc = computed(() => {
    const barang = this.barang();
    const valuta = this.docValue()?.kodeValuta ?? '';

    const cells = [
      { label: 'Freight', value: formatAmount(barang?.freight) },
      { label: 'Asuransi', value: formatAmount(barang?.asuransi) },
      { label: 'Nilai VD', value: formatAmount(barang?.nilaiVd) },
      { label: `Nilai CIF${valuta ? ` (${valuta})` : ''}`, value: formatAmount(barang?.cif) },
      { label: 'Harga Satuan (IDR)', value: formatAmount(barang?.hargaSatuan) },
      { label: 'Nilai Pabean (IDR)', value: formatAmount(barang?.cifRupiah) },
    ];

    return cells.map((cell, index) => ({
      ...cell,
      highlight: index === cells.length - 1,
      classes:
        'flex flex-col gap-[3px] px-[14px] py-[11px] ' +
        (index % 3 === 2 ? '' : 'border-r border-(--border) ') +
        (index < 3 ? 'border-b border-(--border) ' : '') +
        (index === cells.length - 1 ? 'bg-(--accent-soft)' : 'bg-(--surface-2)'),
    }));
  });

  protected readonly perbedaanOptions = [
    { value: 'Y', label: 'Ada' },
    { value: 'T', label: 'Tidak Ada' },
  ] as const;

  protected readonly cifMismatch = computed(() => {
    const barang = this.barang();
    const doc = this.docValue();
    if (!barang || !doc || barang.cif == null || doc.cif == null) return null;
    if (barang.cif === doc.cif) return null;

    const others = (doc.jmlBarang ?? 0) - 1;
    if (others < 1) return null;

    return { barang: barang.cif, transaksi: doc.cif, others };
  });

  protected readonly invoiceHint = computed(() => {
    const valuta = this.docValue()?.kodeValuta;
    return valuta ? `CIF · ${valuta}` : null;
  });

  protected readonly kondisiOptions = this._codes('goods-conditions');
  protected readonly negaraOptions = this._codes('countries');
  protected readonly satuanOptions = this._codes('units');
  protected readonly metodeOptions = this._codes('customs-valuation-methods');
  protected readonly alasanOptions = this._codes('valuation-reasons');
  protected readonly fasilitasOptions = this._codes('tariff-facilities');

  protected readonly kondisiLabel = (value: string): string =>
    referenceLabel(this.kondisiOptions(), value);

  protected readonly negaraLabel = (value: string): string =>
    referenceLabel(this.negaraOptions(), value);

  protected readonly satuanLabel = (value: string): string =>
    referenceLabel(this.satuanOptions(), value);

  protected readonly metodeLabel = (value: string): string =>
    referenceLabel(this.metodeOptions(), value);

  protected readonly alasanLabel = (value: string): string =>
    referenceLabel(this.alasanOptions(), value);

  protected readonly fasilitasLabel = (value: string): string =>
    referenceLabel(this.fasilitasOptions(), value);

  constructor() {
    effect(() => {
      const barang = this.barang();
      const editable = this.editable();

      untracked(() => {
        this._patch(barang);
        this.form.markAsPristine();
        if (editable) this.form.enable({ emitEvent: false });
        else this.form.disable({ emitEvent: false });
      });
    });

    effect(() => {
      const control = this.form.controls.alasanPenentuanNilai;
      control.setValidators(this.showAlasan() ? [Validators.required] : []);
      control.updateValueAndValidity({ emitEvent: false });
    });
  }

  private _codes(kind: string) {
    const resource = rxResource({ stream: () => this._api.codes(kind) });
    return computed(() => (resource.hasValue() ? resource.value() : undefined));
  }

  private _patch(barang: Bc20DetailItemResponse | undefined): void {
    this.form.patchValue({
      noHs: barang?.noHs ?? '',
      uraianBarang: barang?.uraianBarang ?? '',
      merk: barang?.merk ?? '',
      tipe: barang?.tipe ?? '',
      flagBarangBaru: barang?.flagBarangBaru ?? '',
      kdNegaraAsal: barang?.kdNegaraAsalBarang ?? '',
      qty: barang?.jmlSatuan == null ? '' : String(barang.jmlSatuan),
      kodeSatuan: barang?.kodeSatuan ?? '',
      nilaiBarang: barang?.nilaiBarang == null ? '' : String(barang.nilaiBarang),
      mtdPenentuanNilai: barang?.mtdPenentuanNilai ?? '',
      statePerbedaanHarga: barang?.statePerbedaanHarga ?? '',
      alasanPenentuanNilai: barang?.alasanPenentuanNilai ?? '',
      kodeTarifBm: '',
      tarifBm: '',
      tarifPpn: '',
      tarifPph: '',
      kdFasBm: '',
      kdFasPpn: '',
      kdFasPph: '',
      fasBm: '',
      fasPpn: '',
      fasPph: '',
    });
  }

  private _body(): Bc20BarangRequest {
    const value = this.form.getRawValue();

    return {
      noHs: value.noHs,
      uraianBarang: value.uraianBarang,
      merk: code(value.merk),
      tipe: code(value.tipe),
      flagBarangBaru: code(value.flagBarangBaru),
      kdNegaraAsal: code(value.kdNegaraAsal),
      qty: num(value.qty),
      kodeSatuan: code(value.kodeSatuan),
      nilaiBarang: num(value.nilaiBarang),
      mtdPenentuanNilai: code(value.mtdPenentuanNilai),
      statePerbedaanHarga: code(value.statePerbedaanHarga),
      alasanPenentuanNilai: code(value.alasanPenentuanNilai),
      kodeTarifBm: code(value.kodeTarifBm),
      tarifBm: num(value.tarifBm),
      tarifPpn: num(value.tarifPpn),
      tarifPph: num(value.tarifPph),
      kdFasBm: code(value.kdFasBm),
      kdFasPpn: code(value.kdFasPpn),
      kdFasPph: code(value.kdFasPph),
      fasBm: num(value.fasBm),
      fasPpn: num(value.fasPpn),
      fasPph: num(value.fasPph),
    };
  }

  protected errorFor(name: string): string | null {
    const control = this.form.get(name);
    if (!control || control.disabled || !control.touched || !control.errors) return null;

    const errors = control.errors;
    if (typeof errors['server'] === 'string') return errors['server'];
    if (errors['required']) return 'Wajib diisi';
    if (errors['maxlength']) return `Maksimal ${errors['maxlength'].requiredLength} karakter`;
    return 'Nilai tidak valid';
  }

  protected setPerbedaan(value: string): void {
    if (!this.editable()) return;
    this.form.controls.statePerbedaanHarga.setValue(value);
    this.form.controls.statePerbedaanHarga.markAsDirty();
  }

  protected scrollTo(id: string): void {
    document.querySelector(`[data-bsec="${id}"]`)?.scrollIntoView({ behavior: 'smooth' });
  }

  protected close(): void {
    void this._router.navigate(['/pabean/bc20', this.nomorAju()], {
      queryParams: { tab: 'barang' },
    });
  }

  protected save(again: boolean): void {
    this.form.markAllAsTouched();
    clearServerErrors(this.form);

    if (this.form.invalid || this.saving()) return;

    const seri = this.seriNumber();

    if (this.form.pristine && seri !== null) {
      if (!again) this.close();
      return;
    }

    this.saving.set(true);

    const nomorAju = this.nomorAju();
    const body = this._body();
    const request =
      seri === null
        ? this._api.createBarang(nomorAju, body).pipe(map(() => undefined))
        : this._api.updateBarang(nomorAju, seri, body);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.form.markAsPristine();
        notifySuccess('Barang tersimpan.');
        if (again) this._next();
        else this.close();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        const { applied, unmatched } = applyServerErrors(this.form, error);
        if (unmatched.length > 0) notifyError(error, unmatched[0]);
        else if (applied === 0) notifyError(error, problemMessage(error, 'Gagal menyimpan barang.'));
      },
    });
  }

  private _next(): void {
    if (this.seriNumber() !== null) {
      void this._router.navigate(['/pabean/bc20', this.nomorAju(), 'barang']);
      return;
    }

    this._patch(undefined);
    this.form.markAsPristine();
  }
}
