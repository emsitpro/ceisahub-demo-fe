import { describe, expect, it } from 'vitest';
import { isBc20Editable } from './bc20-status';

describe('isBc20Editable', () => {
  it('mengizinkan edit hanya pada Draft', () => {
    expect(isBc20Editable('000')).toBe(true);
  });

  it('mengunci status yang datang dari CEISA', () => {
    for (const code of ['001', '100', '110', '120', '200', '800', '900']) {
      expect(isBc20Editable(code)).toBe(false);
    }
  });

  it('mengunci saat status kosong', () => {
    expect(isBc20Editable(null)).toBe(false);
    expect(isBc20Editable(undefined)).toBe(false);
    expect(isBc20Editable('')).toBe(false);
  });
});
