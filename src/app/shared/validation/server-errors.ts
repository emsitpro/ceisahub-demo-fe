import { AbstractControl, FormGroup } from '@angular/forms';
import { isValidationProblem, problemOf } from './problem';

export interface AppliedErrors {
  applied: number;
  unmatched: string[];
}

export function applyServerErrors(form: FormGroup, error: unknown): AppliedErrors {
  const problem = problemOf(error);
  if (!isValidationProblem(problem)) return { applied: 0, unmatched: [] };

  const result: AppliedErrors = { applied: 0, unmatched: [] };

  for (const [key, messages] of Object.entries(problem.errors)) {
    const message = messages[0];
    if (message === undefined) continue;

    const control = findControl(form, key);
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), server: message });
      control.markAsTouched();
      result.applied++;
    } else {
      result.unmatched.push(...messages);
    }
  }

  return result;
}

export function clearServerErrors(form: FormGroup): void {
  for (const control of Object.values(form.controls)) {
    const errors = control.errors;
    if (!errors || !('server' in errors)) continue;

    const rest = Object.fromEntries(Object.entries(errors).filter(([key]) => key !== 'server'));
    control.setErrors(Object.keys(rest).length > 0 ? rest : null);
  }
}

function findControl(form: FormGroup, key: string): AbstractControl | null {
  for (const path of candidatePaths(key)) {
    const control = form.get(path);
    if (control) return control;
  }
  return null;
}

function candidatePaths(key: string): string[] {
  const normalised = key.replace(/\[(\d+)\]/g, '.$1');
  const segments = normalised.split('.').filter((segment) => segment.length > 0);
  const camel = segments.map(toCamel).join('.');
  const raw = segments.join('.');
  const last = segments[segments.length - 1];

  return [...new Set([raw, camel, last, toCamel(last ?? '')])].filter((p) => p.length > 0);
}

function toCamel(segment: string): string {
  if (/^\d+$/.test(segment)) return segment;
  return segment.charAt(0).toLowerCase() + segment.slice(1);
}
