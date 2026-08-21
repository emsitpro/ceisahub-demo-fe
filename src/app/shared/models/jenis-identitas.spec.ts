import { describe, expect, it } from 'vitest';
import { JENIS_IDENTITAS, jenisIdentitasLabel } from './jenis-identitas';

describe('JENIS_IDENTITAS', () => {
  it('carries the five codes CEISA publishes, in order', () => {
    expect(JENIS_IDENTITAS.map((item) => item.kode)).toEqual(['2', '3', '4', '5', '6']);
    expect(JENIS_IDENTITAS.map((item) => item.nama)).toEqual([
      'PASPOR',
      'KTP',
      'LAINNYA',
      'NPWP 15 DIGIT',
      'NPWP 16 DIGIT',
    ]);
  });
});

describe('jenisIdentitasLabel', () => {
  it('renders code and name the way the design shows it', () => {
    expect(jenisIdentitasLabel('5')).toBe('5 — NPWP 15 DIGIT');
  });

  it('accepts the number the API sends for IdentityType', () => {
    expect(jenisIdentitasLabel(6)).toBe('6 — NPWP 16 DIGIT');
  });

  it('shows an unknown code as itself rather than hiding it', () => {
    expect(jenisIdentitasLabel('9')).toBe('9');
  });

  it('is empty when there is no value, so the field reads as unset', () => {
    expect(jenisIdentitasLabel(null)).toBe('');
    expect(jenisIdentitasLabel(undefined)).toBe('');
    expect(jenisIdentitasLabel('')).toBe('');
  });
});
