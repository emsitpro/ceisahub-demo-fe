import { HttpErrorResponse } from '@angular/common/http';

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  traceId?: string;
}

export interface ValidationProblem extends ProblemDetails {
  errors: Record<string, string[]>;
}

export function isValidationProblem(value: unknown): value is ValidationProblem {
  if (typeof value !== 'object' || value === null) return false;
  const errors = (value as ValidationProblem).errors;
  return typeof errors === 'object' && errors !== null && !Array.isArray(errors);
}

export function problemOf(error: unknown): ProblemDetails | null {
  if (!(error instanceof HttpErrorResponse)) return null;
  const body = error.error as unknown;
  return typeof body === 'object' && body !== null ? (body as ProblemDetails) : null;
}

export function problemMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'Tidak dapat terhubung ke server.';
    const title = problemOf(error)?.title;
    if (title) return title;
  }
  return fallback;
}

export function validationMessages(error: unknown): string[] {
  const problem = problemOf(error);
  if (!isValidationProblem(problem)) return [];
  return Object.values(problem.errors).flat();
}
