import { Signal, effect, inject, signal, untracked } from '@angular/core';
import { FormGroup } from '@angular/forms';
import type { Bc20DetailResponse } from '@api/models/bc-20-detail-response';
import { notifyError, notifySuccess } from '@shared/ui/notify';
import { problemMessage } from '@shared/validation/problem';
import { applyServerErrors, clearServerErrors } from '@shared/validation/server-errors';
import { Bc20Api, type Bc20SectionPath } from './bc20.api';

export interface SectionFormOptions<T extends object> {
  doc: Signal<Bc20DetailResponse>;
  editable: Signal<boolean>;
  path: Bc20SectionPath;
  form: FormGroup;
  patch: (doc: Bc20DetailResponse) => void;
  body: () => T;
  saved: () => void;
}

export interface SectionForm {
  saving: Signal<boolean>;
  save: () => void;
}

export function sectionForm<T extends object>(options: SectionFormOptions<T>): SectionForm {
  const api = inject(Bc20Api);
  const saving = signal(false);

  effect(() => {
    const doc = options.doc();
    const editable = options.editable();

    untracked(() => {
      options.patch(doc);
      options.form.markAsPristine();
      if (editable) options.form.enable({ emitEvent: false });
      else options.form.disable({ emitEvent: false });
    });
  });

  function save(): void {
    const form = options.form;
    form.markAllAsTouched();
    clearServerErrors(form);

    if (form.invalid || form.pristine || saving()) return;

    saving.set(true);

    api.updateSection(options.doc().nomorAju ?? '', options.path, options.body()).subscribe({
      next: () => {
        saving.set(false);
        form.markAsPristine();
        notifySuccess('Perubahan tersimpan.');
        options.saved();
      },
      error: (error: unknown) => {
        saving.set(false);
        const { applied, unmatched } = applyServerErrors(form, error);
        if (unmatched.length > 0) notifyError(error, unmatched[0]);
        else if (applied === 0) notifyError(error, problemMessage(error, 'Gagal menyimpan.'));
      },
    });
  }

  return { saving, save };
}
