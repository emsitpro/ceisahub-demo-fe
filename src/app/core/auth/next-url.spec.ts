import { describe, expect, it } from 'vitest';
import { safeNextUrl } from './next-url';

describe('safeNextUrl', () => {
  it('returns the encoded next path', () => {
    expect(safeNextUrl('/login?next=%2Fpabean%2Fbc20')).toBe('/pabean/bc20');
  });

  it('keeps query and fragment on the target', () => {
    expect(safeNextUrl('/login?next=%2Fpabean%2Fbc20%3Fpage%3D2')).toBe('/pabean/bc20?page=2');
  });

  it('falls back when there is no next parameter', () => {
    expect(safeNextUrl('/login')).toBe('/');
    expect(safeNextUrl('/login?other=1')).toBe('/');
  });

  it('falls back on an empty next', () => {
    expect(safeNextUrl('/login?next=')).toBe('/');
  });

  it('rejects absolute URLs', () => {
    expect(safeNextUrl('/login?next=https%3A%2F%2Fevil.com')).toBe('/');
    expect(safeNextUrl('/login?next=javascript%3Aalert(1)')).toBe('/');
  });

  it('rejects protocol-relative URLs', () => {
    expect(safeNextUrl('/login?next=%2F%2Fevil.com')).toBe('/');
    expect(safeNextUrl('/login?next=%2F%5Cevil.com')).toBe('/');
  });

  it('rejects control characters that browsers strip before resolving', () => {
    expect(safeNextUrl('/login?next=%2F%09%2Fevil.com')).toBe('/');
    expect(safeNextUrl('/login?next=%2F%0Ajavascript%3Aalert(1)')).toBe('/');
  });

  it('honours a custom fallback', () => {
    expect(safeNextUrl('/login?next=https%3A%2F%2Fevil.com', '/beranda')).toBe('/beranda');
  });
});
