import { describe, expect, it } from 'vitest';
import {
  PENAMBAH_ROWS,
  PENGURANG_ROWS,
  costComponentTotals,
  isCostComponentFilled,
} from './bc20-cost-component';

describe('costComponentTotals', () => {
  it('menjumlahkan A dari harga invoice dan pembayaran tidak langsung', () => {
    const totals = costComponentTotals({ hargaInvoice: 10_000, pembayaranTidakLangsung: 500 });
    expect(totals.a).toBe(10_500);
  });

  it('mengurangi diskon untuk mendapat C', () => {
    const totals = costComponentTotals({
      hargaInvoice: 10_000,
      pembayaranTidakLangsung: 500,
      diskon: 300,
    });
    expect(totals.b).toBe(300);
    expect(totals.c).toBe(10_200);
  });

  it('menjumlahkan kesepuluh baris penambah jadi D', () => {
    const values = Object.fromEntries(PENAMBAH_ROWS.map((row, i) => [row.field, i + 1]));
    expect(costComponentTotals(values).d).toBe(55);
  });

  it('menjumlahkan kelima baris pengurang jadi F', () => {
    const values = Object.fromEntries(PENGURANG_ROWS.map((row, i) => [row.field, i + 1]));
    expect(costComponentTotals(values).f).toBe(15);
  });

  it('menghitung E sebagai C + D', () => {
    const totals = costComponentTotals({ hargaInvoice: 1_000, diskon: 100, assist: 50 });
    expect(totals.c).toBe(900);
    expect(totals.d).toBe(50);
    expect(totals.e).toBe(950);
  });

  it('menghitung footer sebagai E − F + VD', () => {
    const totals = costComponentTotals({ hargaInvoice: 1_000, assist: 200, bunga: 100 }, 25);
    expect(totals.e).toBe(1_200);
    expect(totals.f).toBe(100);
    expect(totals.total).toBe(1_125);
  });

  it('memperlakukan field kosong sebagai nol', () => {
    const totals = costComponentTotals({ hargaInvoice: null, diskon: undefined });
    expect(totals).toEqual({ a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, total: 0 });
  });

  it('tidak menambahkan VD kalau tidak diberikan', () => {
    expect(costComponentTotals({ hargaInvoice: 500 }).total).toBe(500);
  });
});

describe('isCostComponentFilled', () => {
  it('lengkap saat harga invoice lebih dari nol', () => {
    expect(isCostComponentFilled({ hargaInvoice: 1 })).toBe(true);
  });

  it('belum diisi saat harga invoice nol, kosong, atau tidak ada', () => {
    expect(isCostComponentFilled({ hargaInvoice: 0 })).toBe(false);
    expect(isCostComponentFilled({})).toBe(false);
    expect(isCostComponentFilled(null)).toBe(false);
  });
});
