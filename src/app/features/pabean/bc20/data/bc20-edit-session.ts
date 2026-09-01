import { Injectable, computed, signal } from '@angular/core';
import type { SectionForm } from './bc20-section-form';

@Injectable()
export class Bc20EditSession {
  readonly editable = signal(false);

  private readonly _active = signal<SectionForm | null>(null);

  readonly canSave = computed(() => this.editable() && this._active() !== null);
  readonly saving = computed(() => this._active()?.saving() ?? false);

  register(form: SectionForm): void {
    this._active.set(form);
  }

  clear(form: SectionForm): void {
    if (this._active() === form) this._active.set(null);
  }

  save(): void {
    this._active()?.save();
  }
}
