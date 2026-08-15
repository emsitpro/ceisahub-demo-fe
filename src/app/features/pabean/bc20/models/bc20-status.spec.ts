import { describe, expect, it } from 'vitest';
import { BC20_STATUS_LABELS, bc20StatusLabel } from './bc20-status';

describe('bc20StatusLabel', () => {
  it('covers every status the backend defines', () => {
    expect(Object.keys(BC20_STATUS_LABELS)).toHaveLength(46);
  });

  it('reads the codes seen in real data', () => {
    expect(bc20StatusLabel('000')).toBe('Draft');
    expect(bc20StatusLabel('001')).toBe('Perekaman Dokumen');
    expect(bc20StatusLabel('120')).toBe('Reject');
  });

  /* A code CEISA adds before we regenerate must still render, not vanish. */
  it('falls back to the raw code for an unknown status', () => {
    expect(bc20StatusLabel('999')).toBe('999');
  });

  it('shows a dash when there is no status', () => {
    expect(bc20StatusLabel(null)).toBe('—');
    expect(bc20StatusLabel('')).toBe('—');
  });
});
