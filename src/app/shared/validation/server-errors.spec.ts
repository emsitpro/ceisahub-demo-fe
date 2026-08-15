import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { applyServerErrors, clearServerErrors } from './server-errors';
import { problemMessage, validationMessages } from './problem';

const fb = new FormBuilder();

function validationError(errors: Record<string, string[]>): HttpErrorResponse {
  return new HttpErrorResponse({
    status: 400,
    error: { title: 'One or more validation errors occurred.', status: 400, errors },
  });
}

describe('applyServerErrors', () => {
  it('puts a PascalCase server error on its camelCase control', () => {
    const form = fb.group({ searchNomorAju: [''] });

    const result = applyServerErrors(form, validationError({ SearchNomorAju: ['Minimal 3 karakter.'] }));

    expect(result.applied).toBe(1);
    expect(form.controls.searchNomorAju.errors?.['server']).toBe('Minimal 3 karakter.');
    expect(form.controls.searchNomorAju.touched).toBe(true);
  });

  it('matches a control that already uses the server casing', () => {
    const form = fb.group({ SearchNomorAju: [''] });
    expect(applyServerErrors(form, validationError({ SearchNomorAju: ['x'] })).applied).toBe(1);
  });

  it('resolves an indexed path onto a nested control', () => {
    const form = fb.group({ barang: fb.array([fb.group({ hsCode: [''] })]) });

    const result = applyServerErrors(form, validationError({ 'Barang[0].HsCode': ['HS tidak valid.'] }));

    expect(result.applied).toBe(1);
    expect(form.get('barang.0.hsCode')?.errors?.['server']).toBe('HS tidak valid.');
  });

  /*
   * The backend validates things the form has no input for — tenant scoping
   * rejects a missing CompanyId. Dropping those would leave the screen looking
   * like the submit did nothing.
   */
  it('returns messages that belong to no field instead of discarding them', () => {
    const form = fb.group({ status: [''] });

    const result = applyServerErrors(
      form,
      validationError({
        Status: ['Status harus 3 digit angka.'],
        CompanyId: ['CompanyId wajib diisi (tenant scoping).'],
      }),
    );

    expect(result.applied).toBe(1);
    expect(result.unmatched).toEqual(['CompanyId wajib diisi (tenant scoping).']);
  });

  it('ignores a plain ProblemDetails that carries no field errors', () => {
    const form = fb.group({ email: [''] });
    const error = new HttpErrorResponse({ status: 401, error: { title: 'Email atau password salah.' } });

    expect(applyServerErrors(form, error)).toEqual({ applied: 0, unmatched: [] });
    expect(form.controls.email.errors).toBeNull();
  });

  it('keeps client validators when server errors are cleared', () => {
    const form = fb.group({ email: ['', Validators.required] });
    applyServerErrors(form, validationError({ Email: ['Sudah terpakai.'] }));

    clearServerErrors(form);

    expect(form.controls.email.errors?.['server']).toBeUndefined();
    expect(form.controls.email.errors?.['required']).toBe(true);
  });

  it('clears the control entirely when only the server error was there', () => {
    const form = fb.group({ email: ['a@b.c'] });
    applyServerErrors(form, validationError({ Email: ['Sudah terpakai.'] }));

    clearServerErrors(form);

    expect(form.controls.email.errors).toBeNull();
  });
});

describe('problemMessage', () => {
  it('prefers the Indonesian title from ProblemDetails', () => {
    const error = new HttpErrorResponse({ status: 401, error: { title: 'Email atau password salah.' } });
    expect(problemMessage(error, 'fallback')).toBe('Email atau password salah.');
  });

  it('reports an unreachable server distinctly', () => {
    expect(problemMessage(new HttpErrorResponse({ status: 0 }), 'fallback')).toBe(
      'Tidak dapat terhubung ke server.',
    );
  });

  it('falls back on a non-HTTP error', () => {
    expect(problemMessage(new Error('boom'), 'Gagal.')).toBe('Gagal.');
  });
});

describe('validationMessages', () => {
  it('flattens every field message for a submit summary', () => {
    const error = validationError({ A: ['satu', 'dua'], B: ['tiga'] });
    expect(validationMessages(error)).toEqual(['satu', 'dua', 'tiga']);
  });

  it('is empty for a non-validation problem', () => {
    expect(validationMessages(new HttpErrorResponse({ status: 500, error: { title: 'x' } }))).toEqual(
      [],
    );
  });
});
