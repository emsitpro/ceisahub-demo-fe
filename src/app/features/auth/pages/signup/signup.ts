import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { problemMessage } from '@shared/validation/problem';
import { applyServerErrors, clearServerErrors } from '@shared/validation/server-errors';
import { SignupApi } from '../../data/signup.api';
import { AuthLayout } from '../../ui/auth-layout';
import { HlmButtonImports } from '@spartan-ng/helm/button';

const FALLBACK_NOTICE = 'Pendaftaran terkirim. Kami akan menghubungi Anda setelah verifikasi.';

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout, HlmButtonImports],
  templateUrl: './signup.html',
})
export class Signup {
  private readonly _fb = inject(FormBuilder);
  private readonly _api = inject(SignupApi);
  private readonly _router = inject(Router);

  protected readonly form = this._fb.nonNullable.group({
    companyName: ['', [Validators.required, Validators.maxLength(200)]],
    address: ['', [Validators.maxLength(100)]],
    picName: ['', [Validators.required, Validators.maxLength(100)]],
    picEmail: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
  });

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected submit(): void {
    this.form.markAllAsTouched();
    clearServerErrors(this.form);
    if (this.form.invalid || this.submitting()) return;

    this.submitting.set(true);
    this.error.set(null);

    this._api.register(this.form.getRawValue()).subscribe({
      next: (message) => {
        this.submitting.set(false);
        void this._router.navigate(['/login'], {
          state: { notice: message ?? FALLBACK_NOTICE },
        });
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        const { applied, unmatched } = applyServerErrors(this.form, err);
        const fallback = applied > 0 ? null : problemMessage(err, 'Pendaftaran gagal. Coba lagi.');
        this.error.set(unmatched[0] ?? fallback);
      },
    });
  }
}
