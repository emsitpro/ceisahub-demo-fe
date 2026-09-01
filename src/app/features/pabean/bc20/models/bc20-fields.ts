import { EMPTY, formatAmount, formatDate, formatQuantity } from '@shared/format/format';

export type FieldKind = 'text' | 'number' | 'date';

export interface DetailField {
  label: string;
  control: string | null;
  value: string;
  kind: FieldKind;
  mono: boolean;
  required: boolean;
  hint: string | null;
  placeholder: string;
}

export interface DetailCard {
  title: string;
  fields: DetailField[];
  action?: string;
}

export interface FieldOptions {
  mono?: boolean;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  kind?: FieldKind;
}

export function field(label: string, control: string, options: FieldOptions = {}): DetailField {
  return {
    label,
    control,
    value: '',
    kind: options.kind ?? 'text',
    mono: options.mono ?? false,
    required: options.required ?? false,
    hint: options.hint ?? null,
    placeholder: options.placeholder ?? '',
  };
}

function display(label: string, value: string, mono: boolean): DetailField {
  return {
    label,
    control: null,
    value,
    kind: 'text',
    mono,
    required: false,
    hint: null,
    placeholder: '',
  };
}

export function text(label: string, value: string | null | undefined, mono = false): DetailField {
  return display(label, value?.trim() ? value : EMPTY, mono);
}

export function amount(label: string, value: number | null | undefined): DetailField {
  return display(label, formatAmount(value), true);
}

export function quantity(label: string, value: number | null | undefined): DetailField {
  return display(label, formatQuantity(value), true);
}

export function date(label: string, value: string | null | undefined): DetailField {
  return display(label, formatDate(value), true);
}

export function unavailable(label: string): DetailField {
  return display(label, 'Data ini belum tersedia', false);
}

export function sum(values: (number | null | undefined)[]): number {
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

export function isoDateInput(value: string | null | undefined): string {
  return value?.slice(0, 10) ?? '';
}
