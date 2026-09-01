import { Component, effect, inject, input, model, output } from '@angular/core';
import { OverlayPositionBuilder } from '@angular/cdk/overlay';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import {
  HlmDatePickerImports,
  provideHlmDateRangePickerConfig,
} from '@spartan-ng/helm/date-picker';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { applyServerErrors, clearServerErrors } from '@shared/validation/server-errors';
import { formatDateRange, parseIsoDate, toIsoDate } from '@shared/format/format';
import { BC20_STATUS_LABELS, bc20StatusLabel } from '../../models/bc20-status';
import { EMPTY_BC20_FILTER, type Bc20Filter } from '../../models/bc20-filter';

@Component({
  selector: 'app-bc20-filter-dialog',
  imports: [
    ReactiveFormsModule,
    HlmInput,
    HlmButtonImports,
    HlmSelectImports,
    HlmDatePickerImports,
    HlmDialogImports,
  ],
  providers: [
    provideHlmDateRangePickerConfig<Date>({
      formatDates: formatDateRange,
    }),
  ],
  templateUrl: './bc20-filter-dialog.html',
})
export class Bc20FilterDialog {
  private readonly _fb = inject(FormBuilder);

  readonly open = model.required<boolean>();

  readonly value = input.required<Bc20Filter>();

  readonly error = input<unknown>(null);

  readonly applied = output<Bc20Filter>();

  protected readonly statusOptions = Object.entries(BC20_STATUS_LABELS);

  protected readonly statusLabel = (code: string): string =>
    code ? `${code} · ${bc20StatusLabel(code)}` : 'Semua status';

  protected readonly position = inject(OverlayPositionBuilder)
    .global()
    .centerHorizontally()
    .top('70px');

  protected readonly form = this._fb.nonNullable.group({
    searchNomorAju: ['', [Validators.minLength(3), Validators.maxLength(26)]],
    tanggal: this._fb.control<[Date, Date] | null>(null),
    kodeKantor: [''],
    status: [''],
  });

  constructor() {
    effect(() => {
      const filter = this.value();
      const start = parseIsoDate(filter.tanggalMulai);
      const end = parseIsoDate(filter.tanggalAkhir);

      this.form.setValue({
        searchNomorAju: filter.searchNomorAju,
        tanggal: start && end ? [start, end] : null,
        kodeKantor: filter.kodeKantor,
        status: filter.status,
      });
    });

    effect(() => {
      const error = this.error();
      if (error && applyServerErrors(this.form, error).applied > 0) this.open.set(true);
    });
  }

  protected close(): void {
    this.open.set(false);
  }

  protected submit(): void {
    clearServerErrors(this.form);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const { searchNomorAju, tanggal, kodeKantor, status } = this.form.getRawValue();

    this.applied.emit({
      searchNomorAju,
      tanggalMulai: tanggal ? toIsoDate(tanggal[0]) : '',
      tanggalAkhir: tanggal ? toIsoDate(tanggal[1]) : '',
      kodeKantor,
      status,
    });
    this.close();
  }

  protected clear(): void {
    this.form.reset();
    this.applied.emit({ ...EMPTY_BC20_FILTER });
    this.close();
  }

  protected nomorAjuError(): string | null {
    const control = this.form.controls.searchNomorAju;
    if (!control.touched || control.valid) return null;

    return (
      (control.getError('server') as string | undefined) ??
      'Nomor aju minimal 3 dan maksimal 26 karakter.'
    );
  }
}
