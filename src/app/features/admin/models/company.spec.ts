import { describe, expect, it } from 'vitest';
import { COMPANY_STATUSES, companyStatusLabel, companyStatusTone } from './company.model';

describe('companyStatusLabel', () => {
  it('drops the underscore the API sends', () => {
    expect(companyStatusLabel('AWAITING_APPROVE')).toBe('AWAITING APPROVE');
  });

  it('leaves a code without an underscore alone', () => {
    expect(companyStatusLabel('APPROVED')).toBe('APPROVED');
    expect(companyStatusLabel('REJECTED')).toBe('REJECTED');
  });

  it('shows a dash when there is no status', () => {
    expect(companyStatusLabel(null)).toBe('—');
    expect(companyStatusLabel('')).toBe('—');
  });

  it('never changes the code itself, which is what the API filters on', () => {
    for (const status of COMPANY_STATUSES) {
      expect(companyStatusLabel(status)).toBe(status.replace('_', ' '));
      expect(status).toMatch(/^[A-Z_]+$/);
    }
  });
});

describe('companyStatusTone', () => {
  it('greens approved, reds rejected, ambers anything still waiting', () => {
    expect(companyStatusTone('APPROVED').foreground).toBe('var(--ok)');
    expect(companyStatusTone('REJECTED').foreground).toBe('var(--danger)');
    expect(companyStatusTone('AWAITING_APPROVE').foreground).toBe('var(--warn)');
    expect(companyStatusTone(null).foreground).toBe('var(--warn)');
  });
});
