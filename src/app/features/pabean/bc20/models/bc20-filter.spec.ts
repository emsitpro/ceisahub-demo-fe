import { describe, expect, it } from 'vitest';
import {
  EMPTY_BC20_FILTER,
  activeFilterCount,
  bc20FilterToQuery,
  bc20QueryToFilter,
} from './bc20-filter';

describe('bc20QueryToFilter', () => {
  it('turns a bare query into empty boxes, never undefined', () => {
    expect(bc20QueryToFilter({ page: 1, pageSize: 20 })).toEqual(EMPTY_BC20_FILTER);
  });

  it('round-trips a filter through the query and back', () => {
    const filter = {
      searchNomorAju: '203239',
      tanggalMulai: '2026-08-01',
      tanggalAkhir: '2026-08-15',
      kodeKantor: '040300',
      status: '120',
    };

    expect(bc20QueryToFilter(bc20FilterToQuery(filter))).toEqual(filter);
  });
});

describe('activeFilterCount', () => {
  it('counts nothing for a bare list query', () => {
    expect(activeFilterCount({ page: 1, pageSize: 20, sortDescending: true })).toBe(0);
  });

  it('counts the date range once, however many ends are set', () => {
    expect(activeFilterCount({ tanggalMulai: '2026-08-01' })).toBe(1);
    expect(activeFilterCount({ tanggalAkhir: '2026-08-15' })).toBe(1);
    expect(activeFilterCount({ tanggalMulai: '2026-08-01', tanggalAkhir: '2026-08-15' })).toBe(1);
  });

  it('tops out at 4 — the number of filters the user sees, not query params', () => {
    expect(
      activeFilterCount({
        searchNomorAju: '203239',
        tanggalMulai: '2026-08-01',
        tanggalAkhir: '2026-08-15',
        kodeKantor: '040300',
        status: '120',
      }),
    ).toBe(4);
  });

  it('ignores blanks, so a cleared box never keeps the button lit', () => {
    expect(activeFilterCount({ searchNomorAju: '', kodeKantor: '   ' })).toBe(0);
  });
});

describe('bc20FilterToQuery', () => {
  it('drops every empty field so no blank filter is sent', () => {
    expect(bc20FilterToQuery(EMPTY_BC20_FILTER)).toEqual({
      searchNomorAju: undefined,
      tanggalMulai: undefined,
      tanggalAkhir: undefined,
      kodeKantor: undefined,
      status: undefined,
    });
  });

  it('trims values, so whitespace is not a filter', () => {
    const query = bc20FilterToQuery({
      ...EMPTY_BC20_FILTER,
      searchNomorAju: '  203239  ',
      kodeKantor: '   ',
    });

    expect(query.searchNomorAju).toBe('203239');
    expect(query.kodeKantor).toBeUndefined();
  });

  it('passes the fields the endpoint accepts', () => {
    expect(
      bc20FilterToQuery({
        searchNomorAju: '203239',
        tanggalMulai: '2026-08-01',
        tanggalAkhir: '2026-08-15',
        kodeKantor: '040300',
        status: '120',
      }),
    ).toEqual({
      searchNomorAju: '203239',
      tanggalMulai: '2026-08-01',
      tanggalAkhir: '2026-08-15',
      kodeKantor: '040300',
      status: '120',
    });
  });
});
