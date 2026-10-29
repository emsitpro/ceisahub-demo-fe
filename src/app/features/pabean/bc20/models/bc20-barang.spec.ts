import { describe, expect, it } from 'vitest';
import { barangLevies } from './bc20-barang';

describe('barangLevies', () => {
  it('memakai nilai pabean + BM sebagai dasar PPN dan PPh', () => {
    const levies = barangLevies(78_426_961.2, { bm: 10, ppn: 11, pph: 2.5 });

    expect(levies.nilaiPabean).toBe(78_426_961);
    expect(levies.bm).toBe(7_842_696);
    expect(levies.ppn).toBe(9_489_662);
    expect(levies.pph).toBe(2_156_741);
    expect(levies.total).toBe(19_489_099);
  });

  it('menjumlahkan total dari ketiga baris yang ditampilkan', () => {
    const levies = barangLevies(1_234_567.89, { bm: 7.5, ppn: 11, pph: 2.5 });

    expect(levies.total).toBe(levies.bm + levies.ppn + levies.pph);
  });

  it('menganggap tarif kosong sebagai nol', () => {
    const levies = barangLevies(1_000_000, { bm: null, ppn: null, pph: null });

    expect(levies.nilaiPabean).toBe(1_000_000);
    expect(levies.total).toBe(0);
  });

  it('menganggap nilai pabean kosong sebagai nol', () => {
    expect(barangLevies(null, { bm: 10, ppn: 11, pph: 2.5 }).total).toBe(0);
  });
});
