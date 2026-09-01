import { describe, expect, it } from 'vitest';
import { PUNGUTAN_FASILITAS, pungutanRows } from './bc20-pungutan';

describe('pungutanRows', () => {
  it('lists the six facility columns in the designed order', () => {
    expect(PUNGUTAN_FASILITAS.map((f) => f.code)).toEqual(['1', '2', '9', '6', '5', '7']);
    expect(PUNGUTAN_FASILITAS.map((f) => f.label)).toEqual([
      'DIBAYAR',
      'DTP',
      'DITUNDA',
      'TIDAK DIPUNGUT',
      'DIBEBASKAN',
      'SUDAH DILUNASI',
    ]);
  });

  it('always renders BM, PPN and PPH plus a total row', () => {
    expect(pungutanRows([]).map((r) => r.name)).toEqual(['BM', 'PPN', 'PPH', 'TOTAL']);
  });

  it('puts each value in the column of its facility code', () => {
    const rows = pungutanRows([
      { jenisTarif: 'BM', kodeFasilitas: '1', nilaiPungutan: 12_404_219 },
      { jenisTarif: 'PPN', kodeFasilitas: '1', nilaiPungutan: 98_308_260 },
      { jenisTarif: 'PPH', kodeFasilitas: '5', nilaiPungutan: 22_938_594 },
    ]);

    expect(rows[0].values).toEqual([12_404_219, 0, 0, 0, 0, 0]);
    expect(rows[1].values).toEqual([98_308_260, 0, 0, 0, 0, 0]);
    expect(rows[2].values).toEqual([0, 0, 0, 0, 22_938_594, 0]);
  });

  it('totals each column, not each row', () => {
    const rows = pungutanRows([
      { jenisTarif: 'BM', kodeFasilitas: '1', nilaiPungutan: 100 },
      { jenisTarif: 'PPN', kodeFasilitas: '1', nilaiPungutan: 20 },
      { jenisTarif: 'PPH', kodeFasilitas: '9', nilaiPungutan: 3 },
    ]);

    const total = rows.at(-1);
    expect(total?.name).toBe('TOTAL');
    expect(total?.total).toBe(true);
    expect(total?.values).toEqual([120, 0, 3, 0, 0, 0]);
  });

  it('sums repeated rows of the same jenis and facility', () => {
    const rows = pungutanRows([
      { jenisTarif: 'BM', kodeFasilitas: '1', nilaiPungutan: 10 },
      { jenisTarif: 'BM', kodeFasilitas: '1', nilaiPungutan: 5 },
    ]);

    expect(rows[0].values[0]).toBe(15);
  });

  it('treats a missing nilai as zero', () => {
    const rows = pungutanRows([{ jenisTarif: 'BM', kodeFasilitas: '1', nilaiPungutan: null }]);
    expect(rows[0].values[0]).toBe(0);
  });

  it('appends an unknown jenis after the canonical three', () => {
    const rows = pungutanRows([{ jenisTarif: 'BMKITE', kodeFasilitas: '1', nilaiPungutan: 7 }]);

    expect(rows.map((r) => r.name)).toEqual(['BM', 'PPN', 'PPH', 'BMKITE', 'TOTAL']);
    expect(rows[3].values[0]).toBe(7);
    expect(rows.at(-1)?.values[0]).toBe(7);
  });

  it('drops a row whose facility code is not one of the six', () => {
    const rows = pungutanRows([{ jenisTarif: 'BM', kodeFasilitas: '3', nilaiPungutan: 999 }]);
    expect(rows[0].values).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
