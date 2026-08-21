import { describe, expect, it } from 'vitest';
import { expiringSoonest, expiryOf } from './expiry';
import type { Company } from './company.model';

const NOW = new Date(2026, 7, 15);

function company(id: number, expiredDate: string | null): Company {
  return {
    id,
    pubId: null,
    companyName: `PT ${id}`,
    identityNumber: null,
    status: 'APPROVED',
    picName: null,
    picEmail: null,
    registeredAt: null,
    expiredDate,
    rejectReason: null,
  };
}

describe('expiryOf', () => {
  it('matches the wording the design shows for each bucket', () => {
    expect(expiryOf('2026-01-31', NOW)?.text).toBe('lewat 6 bulan');
    expect(expiryOf('2026-05-31', NOW)?.text).toBe('lewat 2 bulan');
    expect(expiryOf('2026-08-31', NOW)?.text).toBe('16 hari lagi');
    expect(expiryOf('2027-06-30', NOW)?.text).toBe('10 bulan lagi');
  });

  it('colours overdue red, soon amber, and the rest muted', () => {
    expect(expiryOf('2026-01-31', NOW)?.color).toBe('var(--danger)');
    expect(expiryOf('2026-08-31', NOW)?.color).toBe('var(--warn)');
    expect(expiryOf('2027-06-30', NOW)?.color).toBe('var(--text-3)');
  });

  it('counts days, not calendar dates, so today is not yet overdue', () => {
    expect(expiryOf('2026-08-15', NOW)).toEqual({
      text: '0 hari lagi',
      color: 'var(--warn)',
      days: 0,
    });
    expect(expiryOf('2026-08-14', NOW)?.text).toBe('lewat 1 hari');
  });

  it('takes the date part of a timestamp without shifting a day', () => {
    expect(expiryOf('2026-08-31T00:00:00Z', NOW)?.text).toBe('16 hari lagi');
  });

  it('returns null when there is no usable date', () => {
    expect(expiryOf(null, NOW)).toBeNull();
    expect(expiryOf('', NOW)).toBeNull();
    expect(expiryOf('belum ditetapkan', NOW)).toBeNull();
  });
});

describe('expiringSoonest', () => {
  it('puts the most overdue first and drops companies with no expiry', () => {
    const rows = expiringSoonest(
      [
        company(1, '2027-06-30'),
        company(2, null),
        company(3, '2026-01-31'),
        company(4, '2026-08-31'),
      ],
      5,
      NOW,
    );

    expect(rows.map((r) => r.company.id)).toEqual([3, 4, 1]);
  });

  it('keeps only the requested number of rows', () => {
    const rows = expiringSoonest(
      [company(1, '2026-01-31'), company(2, '2026-05-31'), company(3, '2026-08-31')],
      2,
      NOW,
    );

    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.company.id)).toEqual([1, 2]);
  });
});
