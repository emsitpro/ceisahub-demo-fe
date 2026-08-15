import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { problemMessage } from './auth.service';

describe('problemMessage', () => {
  it('shows the Indonesian message the API puts in ProblemDetails.title', () => {
    const error = new HttpErrorResponse({
      status: 401,
      error: { title: 'Email atau password salah.', status: 401 },
    });
    expect(problemMessage(error, 'fallback')).toBe('Email atau password salah.');
  });

  it('reports an unreachable server distinctly', () => {
    const error = new HttpErrorResponse({ status: 0, error: null });
    expect(problemMessage(error, 'fallback')).toBe('Tidak dapat terhubung ke server.');
  });

  it('falls back when the body is not a ProblemDetails', () => {
    const error = new HttpErrorResponse({ status: 500, error: '<html>oops</html>' });
    expect(problemMessage(error, 'Gagal masuk. Coba lagi.')).toBe('Gagal masuk. Coba lagi.');
  });

  it('falls back on a non-HTTP error', () => {
    expect(problemMessage(new Error('boom'), 'Gagal masuk. Coba lagi.')).toBe(
      'Gagal masuk. Coba lagi.',
    );
  });
});
