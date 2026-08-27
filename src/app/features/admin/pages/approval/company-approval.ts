import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmDatePickerImports, provideHlmDatePickerConfig } from '@spartan-ng/helm/date-picker';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { rxResource } from '@angular/core/rxjs-interop';
import { notifySuccess } from '@shared/ui/notify';
import { problemMessage } from '@shared/validation/problem';
import { applyServerErrors, clearServerErrors } from '@shared/validation/server-errors';
import { formatDate, splitInstant, toIsoDate, toIsoInstant } from '@shared/format/format';
import { jenisIdentitasLabel } from '@shared/models/jenis-identitas';
import { CompaniesApi } from '../../data/companies.api';
import { companyStatusLabel, companyStatusTone } from '../../models/company.model';
import { HlmButtonImports } from '@spartan-ng/helm/button';

const UNAVAILABLE = 'Data ini belum tersedia';
const ALREADY_APPROVED = 'Perusahaan sudah disetujui.';
const ALREADY_REJECTED = 'Perusahaan sudah ditolak.';

interface ApprovalField {
  label: string;
  value: string;
  span: 1 | 2;
  mono: boolean;
  missing: boolean;
  select: boolean;
}

@Component({
  selector: 'app-company-approval',
  imports: [ReactiveFormsModule, HlmDatePickerImports, HlmInput, HlmSpinner, HlmButtonImports],
  providers: [provideHlmDatePickerConfig<Date>({ formatDate: (date) => toIsoDate(date) })],
  templateUrl: './company-approval.html',
})
export class CompanyApproval {
  private readonly _fb = inject(FormBuilder);
  private readonly _api = inject(CompaniesApi);
  private readonly _router = inject(Router);

  protected readonly unavailable = UNAVAILABLE;
  protected readonly tone = companyStatusTone;
  protected readonly statusLabel = companyStatusLabel;
  private readonly _routeId = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  protected readonly lookup = rxResource({
    params: () => this._routeId,
    stream: ({ params }) => this._api.detail(params),
  });

  protected readonly company = computed(() => this.lookup.value() ?? null);

  protected readonly loadError = computed(() => {
    const failure = this.lookup.error();
    return failure ? problemMessage(failure, 'Gagal memuat data perusahaan.') : null;
  });

  protected readonly form = this._fb.nonNullable.group({
    expiredDate: [null as Date | null, [Validators.required]],
    expiredTime: ['00:00', [Validators.required]],
    reason: [''],
  });

  protected readonly approved = computed(() => this.company()?.status === 'APPROVED');
  protected readonly rejected = computed(() => this.company()?.status === 'REJECTED');
  protected readonly decided = computed(() => this.approved() || this.rejected());
  protected readonly decidedHint = computed(() =>
    this.approved() ? ALREADY_APPROVED : this.rejected() ? ALREADY_REJECTED : null,
  );

  private _filled = false;

  protected readonly submitting = signal<'approve' | 'reject' | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly submittedAt = computed(() => {
    const registeredAt = this.company()?.registeredAt;
    return registeredAt ? formatDate(registeredAt) : '—';
  });

  protected readonly fields = computed<ApprovalField[]>(() => {
    const company = this.company();

    return [
      field('Nama', company?.companyName, 2, false, false),
      field('Alamat', company?.address, 2, false, false),
      field('PIC Name', company?.picName, 1, false, false),
      field('PIC Email', company?.picEmail, 1, false, false),
      field('Jenis Identitas', jenisIdentitasLabel(company?.identityType), 1, false, true),
      field('Nomor Identitas', company?.identityNumber, 1, true, false),
      field('Jenis API', company?.identityApi, 1, false, true),
      field('Nomor API', company?.apiNumber, 1, true, false),
      field('Status', company?.kodeStatus, 1, false, true),
      field('Unique Identifier', company?.uniqueIdentifier, 1, true, false),
    ];
  });

  protected readonly history = computed(() => {
    const company = this.company();
    console.log(company,"<><><><><<")
    const submitted = company?.registeredAt;

    return [
      {
        label: 'Pendaftaran dikirim',
        time: submitted ? formatDate(submitted) : UNAVAILABLE,
        missing: !submitted,
        dot: submitted ? 'var(--ok)' : 'var(--border-strong)',
      },
      { label: 'Dokumen diverifikasi', time: UNAVAILABLE, missing: true, dot: 'var(--border-strong)' },
      {
        label: 'Menunggu keputusan',
        time: UNAVAILABLE,
        missing: true,
        dot: company?.status === 'AWAITING_APPROVE' ? 'var(--warn)' : 'var(--border-strong)',
      },
    ];
  });

  constructor() {
    effect(() => {
      const company = this.company();
      if (!company || this._filled) return;
      this._filled = true;

      const current = splitInstant(company.expiredDate);
      if (current) {
        this.form.patchValue({ expiredDate: current.date, expiredTime: current.time });
      }

      if (this.decided()) this.form.disable();
    });
  }

  protected approve(): void {
    const company = this.company();
    if (!company || this.decided() || this.submitting()) return;

    this.form.controls.expiredDate.markAsTouched();
    this.form.controls.expiredTime.markAsTouched();
    clearServerErrors(this.form);
    if (this.form.controls.expiredDate.invalid || this.form.controls.expiredTime.invalid) return;

    const value = this.form.getRawValue();
    const expiredAt = toIsoInstant(value.expiredDate!, value.expiredTime);
    if (!expiredAt) {
      this.form.controls.expiredTime.setErrors({ invalid: true });
      return;
    }

    this.submitting.set('approve');
    this.error.set(null);

    this._api.approve(company.id, expiredAt).subscribe({
      next: () => this.done('Perusahaan disetujui.'),
      error: (err: unknown) => this.fail(err, 'Gagal menyetujui perusahaan.'),
    });
  }

  protected reject(): void {
    const company = this.company();
    if (!company || this.decided() || this.submitting()) return;

    clearServerErrors(this.form);
    const reason = this.form.getRawValue().reason.trim();
    if (!reason) {
      this.form.controls.reason.setErrors({ required: true });
      this.form.controls.reason.markAsTouched();
      return;
    }

    this.submitting.set('reject');
    this.error.set(null);

    this._api.reject(company.id, reason).subscribe({
      next: () => this.done('Pendaftaran ditolak.'),
      error: (err: unknown) => this.fail(err, 'Gagal menolak pendaftaran.'),
    });
  }

  protected back(): void {
    void this._router.navigate(['/admin/perusahaan']);
  }

  private done(message: string): void {
    this.submitting.set(null);
    notifySuccess(message);
    this.back();
  }

  private fail(err: unknown, fallback: string): void {
    this.submitting.set(null);
    const { applied, unmatched } = applyServerErrors(this.form, err);
    this.error.set(unmatched[0] ?? (applied > 0 ? null : problemMessage(err, fallback)));
  }
}

function field(
  label: string,
  value: string | null | undefined,
  span: 1 | 2,
  mono: boolean,
  select: boolean,
): ApprovalField {
  return { label, value: value ?? '', span, mono, missing: !value, select };
}

