import { Component, computed, effect, inject, input, model, output, signal } from '@angular/core';
import { OverlayPositionBuilder } from '@angular/cdk/overlay';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import type { Bc20CostComponentItemsResponse } from '@api/models/bc-20-cost-component-items-response';
import type { ReferenceCodeResponse } from '@api/models/reference-code-response';
import type { UpsertBc20KomponenBiayaRequest } from '@api/models/upsert-bc-20-komponen-biaya-request';
import { formatAmount } from '@shared/format/format';
import { notifyError, notifySuccess } from '@shared/ui/notify';
import { problemMessage } from '@shared/validation/problem';
import { applyServerErrors, clearServerErrors } from '@shared/validation/server-errors';
import { Bc20Api } from '../../../data/bc20.api';
import {
  PENAMBAH_ROWS,
  PENGURANG_ROWS,
  VD_FIELDS,
  type CostComponentField,
  type CostComponentValues,
  costComponentTotals,
} from '../../../models/bc20-cost-component';

type CostLine =
  | {
      kind: 'input';
      no: string;
      label: string;
      field: CostComponentField;
      vd: boolean;
      select: 'jenisNilai' | 'asuransi' | null;
    }
  | { kind: 'subtotal'; code: string; label: string; value: number; est: number | null }
  | { kind: 'group'; label: string };

const ALL_FIELDS: readonly CostComponentField[] = [
  'hargaInvoice',
  'pembayaranTidakLangsung',
  'diskon',
  ...PENAMBAH_ROWS.map((row) => row.field),
  ...PENGURANG_ROWS.map((row) => row.field),
];

function referenceLabel(options: ReferenceCodeResponse[] | undefined, code: string): string {
  if (!code) return '—';
  const match = options?.find((option) => option.code === code);
  return match?.name ? `${match.code} — ${match.name}` : code;
}

function num(value: string): number | null {
  return value === '' ? null : Number(value);
}

@Component({
  selector: 'app-bc20-cost-component-dialog',
  imports: [
    ReactiveFormsModule,
    HlmDialogImports,
    HlmButtonImports,
    HlmInput,
    HlmSpinner,
    HlmSelectImports,
  ],
  templateUrl: './bc20-cost-component-dialog.html',
})
export class Bc20CostComponentDialog {
  private readonly _fb = inject(FormBuilder);
  private readonly _api = inject(Bc20Api);

  readonly open = model.required<boolean>();
  readonly nomorAju = input.required<string>();
  readonly editable = input.required<boolean>();
  readonly vd = input.required<number>();
  readonly valuta = input.required<string>();

  readonly saved = output<void>();

  protected readonly formatAmount = formatAmount;

  protected readonly position = inject(OverlayPositionBuilder)
    .global()
    .centerHorizontally()
    .top('40px');

  protected readonly incoterms = rxResource({
    params: () => (this.open() ? true : undefined),
    stream: () => this._api.incoterms(),
  });

  protected readonly asuransiOptions = rxResource({
    params: () => (this.open() ? true : undefined),
    stream: () => this._api.insuranceCodes(),
  });

  protected readonly incotermOptions = computed(() =>
    this.incoterms.hasValue() ? this.incoterms.value() : undefined,
  );

  protected readonly insuranceOptions = computed(() =>
    this.asuransiOptions.hasValue() ? this.asuransiOptions.value() : undefined,
  );

  protected readonly incotermLabel = (code: string): string =>
    referenceLabel(this.incotermOptions(), code);

  protected readonly asuransiLabel = (code: string): string =>
    referenceLabel(this.insuranceOptions(), code);

  protected readonly form = this._fb.nonNullable.group({
    ...(Object.fromEntries(ALL_FIELDS.map((f) => [f, this._fb.nonNullable.control('')])) as Record<
      CostComponentField,
      FormControl<string>
    >),
    kodeIncoterm: this._fb.nonNullable.control(''),
    kodeAsuransi: this._fb.nonNullable.control(''),
  });

  protected readonly saving = signal(false);

  protected readonly data = rxResource({
    params: () => (this.open() ? this.nomorAju() : undefined),
    stream: ({ params }) => this._api.costComponent(params),
  });

  protected readonly dataValue = computed(() =>
    this.data.hasValue() ? this.data.value() : undefined,
  );

  protected readonly fix = computed(() => this.dataValue()?.fix ?? null);
  protected readonly estimation = computed(() => this.dataValue()?.estimation ?? null);

  private readonly _value = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  protected readonly totals = computed(() => {
    this._value();
    this.fix();
    return costComponentTotals(this.moneyValues(), this.vd());
  });

  protected readonly estimationTotals = computed(() =>
    costComponentTotals(this.estimation() ?? {}),
  );

  protected readonly lines = computed<CostLine[]>(() => {
    const totals = this.totals();
    const est = this.estimationTotals();

    const row = (
      no: string,
      label: string,
      field: CostComponentField,
      select: 'jenisNilai' | 'asuransi' | null = null,
    ): CostLine => ({
      kind: 'input',
      no,
      label,
      field,
      vd: VD_FIELDS.includes(field),
      select,
    });

    return [
      { kind: 'group', label: 'Harga yang sebenarnya atau seharusnya dibayar' },
      row('1', 'Harga yang tercantum dalam Invoice', 'hargaInvoice', 'jenisNilai'),
      row(
        '2',
        'Pembayaran tidak langsung (mis. pengurangan piutang pembeli, nota kredit)',
        'pembayaranTidakLangsung',
      ),
      {
        kind: 'subtotal',
        code: 'A',
        label: 'Jumlah harga yang sebenarnya dibayar (1+2)',
        value: totals.a,
        est: null,
      },
      row('B', 'Biaya pengurang (diskon) yang tidak termasuk harga invoice', 'diskon'),
      {
        kind: 'subtotal',
        code: 'C',
        label: 'Jumlah A dikurangi B',
        value: totals.c,
        est: null,
      },
      { kind: 'group', label: 'Biaya yang ditambahkan — belum termasuk harga invoice' },
      ...PENAMBAH_ROWS.map((r, i) =>
        row(String(i + 1), r.label, r.field, r.field === 'asuransi' ? 'asuransi' : null),
      ),
      {
        kind: 'subtotal',
        code: 'D',
        label: 'Jumlah biaya penambah (1 s.d 10)',
        value: totals.d,
        est: est.d,
      },
      {
        kind: 'subtotal',
        code: 'E',
        label: 'Jumlah C ditambah D',
        value: totals.e,
        est: null,
      },
      {
        kind: 'group',
        label: 'Biaya yang tidak perlu ditambahkan — sudah termasuk harga invoice',
      },
      ...PENGURANG_ROWS.map((r, i) => row(String(i + 1), r.label, r.field)),
      {
        kind: 'subtotal',
        code: 'F',
        label: 'Jumlah biaya yang tidak ditambahkan (1 s.d 5)',
        value: totals.f,
        est: null,
      },
    ];
  });

  constructor() {
    effect(() => {
      const fix = this.fix();
      const editable = this.editable();

      const data = this.dataValue();

      this.form.reset(
        {
          ...Object.fromEntries(ALL_FIELDS.map((f) => [f, fix?.[f] == null ? '' : String(fix[f])])),
          kodeIncoterm: data?.kodeIncoterm ?? '',
          kodeAsuransi: data?.kodeAsuransi ?? '',
        } as Record<string, string>,
        { emitEvent: false },
      );

      if (editable) this.form.enable({ emitEvent: false });
      else this.form.disable({ emitEvent: false });
    });
  }

  private moneyValues(): CostComponentValues {
    const raw = this.form.getRawValue();
    return Object.fromEntries(ALL_FIELDS.map((f) => [f, num(raw[f])])) as CostComponentValues;
  }

  protected estimationOf(field: CostComponentField): number | null {
    const estimation: Bc20CostComponentItemsResponse | null = this.estimation();
    return estimation?.[field] ?? null;
  }

  protected close(): void {
    this.open.set(false);
  }

  protected submit(): void {
    if (!this.editable() || this.saving()) return;

    this.form.markAllAsTouched();
    clearServerErrors(this.form);
    if (this.form.invalid || this.form.pristine) return;

    this.saving.set(true);

    const raw = this.form.getRawValue();
    const body: UpsertBc20KomponenBiayaRequest = {
      ...this.moneyValues(),
      kodeIncoterm: raw.kodeIncoterm || null,
      kodeAsuransi: raw.kodeAsuransi || null,
    };

    this._api.upsertCostComponent(this.nomorAju(), body).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.markAsPristine();
        notifySuccess('Komponen biaya tersimpan.');
        this.saved.emit();
        this.close();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        const { applied, unmatched } = applyServerErrors(this.form, error);
        if (unmatched.length > 0) notifyError(error, unmatched[0]);
        else if (applied === 0)
          notifyError(error, problemMessage(error, 'Gagal menyimpan komponen biaya.'));
      },
    });
  }
}
