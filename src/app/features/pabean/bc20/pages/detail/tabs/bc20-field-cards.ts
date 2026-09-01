import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import type { DetailCard } from '../../../models/bc20-fields';

@Component({
  selector: 'app-bc20-field-cards',
  imports: [ReactiveFormsModule, HlmInput, HlmButtonImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bc20-field-cards.html',
})
export class Bc20FieldCards {
  readonly cards = input.required<DetailCard[]>();
  readonly form = input.required<FormGroup>();

  readonly actionClick = output<string>();

  protected errorFor(name: string): string | null {
    const control = this.form().get(name);
    if (!control || control.disabled || !control.touched || !control.errors) return null;

    const errors = control.errors;
    if (typeof errors['server'] === 'string') return errors['server'];
    if (errors['required']) return 'Wajib diisi';
    if (errors['maxlength']) return `Maksimal ${errors['maxlength'].requiredLength} karakter`;
    return 'Nilai tidak valid';
  }
}
