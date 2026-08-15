import { describe, expect, it } from 'vitest';
import { toParams } from './bc20.api';

describe('toParams', () => {
  it('sends only the filters that carry a value', () => {
    const params = toParams({ page: 1, pageSize: 20, searchNomorAju: '', kodeKantor: undefined });

    expect(params.keys().sort()).toEqual(['page', 'pageSize']);
  });

  it('keeps false, which is a real value for sortDescending', () => {
    expect(toParams({ sortDescending: false }).get('sortDescending')).toBe('false');
  });

  it('keeps zero rather than treating it as empty', () => {
    expect(toParams({ page: 0 }).get('page')).toBe('0');
  });

  it('passes filters through unchanged', () => {
    const params = toParams({ status: '120', searchNomorAju: '203239', kodeKantor: '040300' });

    expect(params.get('status')).toBe('120');
    expect(params.get('searchNomorAju')).toBe('203239');
    expect(params.get('kodeKantor')).toBe('040300');
  });
});
