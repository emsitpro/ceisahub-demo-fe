import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { Auth } from '@core/auth/auth.service';
import { problemMessage } from '@shared/validation/problem';
import { safeNextUrl } from '@core/auth/next-url';
import { AuthLayout } from '../../ui/auth-layout';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-signin',
  imports: [ReactiveFormsModule, RouterLink, NgIcon, AuthLayout, HlmButtonImports],
  viewProviders: [provideIcons({ lucideEye, lucideEyeOff })],
  templateUrl: './signin.html',
})
export class Signin {
  private readonly _fb = inject(FormBuilder);
  private readonly _auth = inject(Auth);
  private readonly _router = inject(Router);

  protected readonly form = this._fb.nonNullable.group({
    email: ['', [Validators.required]],
    password: ['', [Validators.required]],
    remember: [false],
  });

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly showPassword = signal(false);
  protected readonly forgotHint = signal(false);
  protected readonly notice = signal<string | null>(
    noticeOf(this._router.getCurrentNavigation()?.extras.state),
  );

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) return;

    const { email, password, remember } = this.form.getRawValue();
    this.submitting.set(true);
    this.error.set(null);

    this._auth.login(email, password, remember).subscribe({
      next: () => {
        this.submitting.set(false);

        void this._router.navigateByUrl(safeNextUrl(this._router.url));
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        this.error.set(problemMessage(err, 'Gagal masuk. Coba lagi.'));
      },
    });
  }
}

function noticeOf(state: Record<string, unknown> | undefined): string | null {
  const notice = state?.['notice'];
  return typeof notice === 'string' ? notice : null;
}
