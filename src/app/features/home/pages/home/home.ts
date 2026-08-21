import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { problemMessage } from '@shared/validation/problem';
import { formatLongDate, formatRelative } from '@shared/format/format';
import { Bc20Api } from '@features/pabean/bc20/data/bc20.api';
import { monthlyBars, toMonthKey } from '../../models/monthly-bars';
import { HlmButtonImports } from '@spartan-ng/helm/button';

const REJECT = '120';

const DUMMY_HINT = 'Angka contoh, datanya belum tersedia';
const DUMMY = {
  draftSub: '2 mendesak',
  draftBar: '60%',
  waitingSub: 'rata-rata 42 mnt',
  waitingBar: '35%',
  rejectBar: '22%',
  sppb: '48',
  sppbSub: '+9 vs Januari',
  sppbBar: '88%',
  responded: 3,
};

const MONTH_CHIP = new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' });

interface StatCard {
  label: string;
  value: string;
  valueDummy: boolean;
  sub: string;
  color: string;
  bar: string;
}

interface ProgressRow {
  label: string;
  value: number;
  dummy: boolean;
  color: string;
  width: string;
}

@Component({
  selector: 'app-home',
  imports: [HlmSpinner, HlmEmptyImports, HlmButtonImports],
  templateUrl: './home.html',
})
export class Home {
  private readonly _api = inject(Bc20Api);
  private readonly _router = inject(Router);

  protected readonly dummyHint = DUMMY_HINT;
  protected readonly today = formatLongDate(new Date());
  protected readonly relative = formatRelative;

  protected readonly year = signal(new Date().getFullYear());
  protected readonly month = signal(toMonthKey(new Date()));

  protected readonly yearOptions = Array.from(
    { length: 5 },
    (_, index) => new Date().getFullYear() - index,
  );

  protected readonly monthOptions = Array.from({ length: 12 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - index);
    return { value: toMonthKey(date), label: MONTH_CHIP.format(date) };
  });

  protected readonly summary = rxResource({
    params: () => ({ date: this.month() }),
    stream: ({ params }) => this._api.statusSummary(params),
  });

  protected readonly dashboard = rxResource({
    params: () => ({ year: this.year() }),
    stream: ({ params }) => this._api.dashboard(params),
  });

  protected readonly rejected = rxResource({
    params: () => ({ status: REJECT, page: 1, pageSize: 3 }),
    stream: ({ params }) => this._api.list(params),
  });

  protected readonly bars = computed(() =>
    monthlyBars(this.dashboard.value()?.stats ?? [], this.year()),
  );

  protected readonly rejectedRows = computed(() => this.rejected.value()?.data ?? []);
  protected readonly rejectedTotal = computed(() => this.rejected.value()?.meta.totalCount);

  protected readonly cards = computed<StatCard[]>(() => {
    const summary = this.summary.value();
    const rejects = this.rejectedTotal();

    return [
      {
        label: 'Draft belum lengkap',
        value: count(summary?.totalDraft),
        valueDummy: false,
        sub: DUMMY.draftSub,
        color: 'var(--warn)',
        bar: DUMMY.draftBar,
      },
      {
        label: 'Menunggu respon CEISA',
        value: count(summary?.totalOnProgress),
        valueDummy: false,
        sub: DUMMY.waitingSub,
        color: 'var(--brand)',
        bar: DUMMY.waitingBar,
      },
      {
        label: 'Perlu tindakan',
        value: count(rejects),
        valueDummy: false,
        sub: 'ditolak / reject',
        color: 'var(--danger)',
        bar: DUMMY.rejectBar,
      },
      {
        label: 'SPPB bulan ini',
        value: DUMMY.sppb,
        valueDummy: true,
        sub: DUMMY.sppbSub,
        color: 'var(--ok)',
        bar: DUMMY.sppbBar,
      },
    ];
  });

  protected readonly progress = computed<ProgressRow[]>(() => {
    const summary = this.summary.value();
    const rows = [
      { label: 'Perekaman Dokumen', value: summary?.totalDraft ?? 0, dummy: false, color: 'var(--warn)' },
      { label: 'Terkirim', value: summary?.totalOnProgress ?? 0, dummy: false, color: 'var(--brand)' },
      { label: 'Respon / Nomor Daftar', value: DUMMY.responded, dummy: true, color: 'var(--text-3)' },
      { label: 'SPPB', value: summary?.totalFinished ?? 0, dummy: false, color: 'var(--ok)' },
    ];

    const total = rows.reduce((sum, row) => sum + row.value, 0);
    return rows.map((row) => ({
      ...row,
      width: total > 0 ? `${Math.round((row.value / total) * 100)}%` : '0%',
    }));
  });

  protected readonly summaryError = computed(() => message(this.summary.error()));
  protected readonly dashboardError = computed(() => message(this.dashboard.error()));
  protected readonly rejectedError = computed(() => message(this.rejected.error()));

  protected setYear(value: string): void {
    this.year.set(Number(value));
  }

  protected open(nomorAju: string): void {
    void this._router.navigate(['/pabean/bc20', nomorAju]);
  }
}

function count(value: number | undefined): string {
  return value === undefined ? '—' : String(value);
}

function message(error: unknown): string | null {
  return error ? problemMessage(error, 'Gagal memuat data.') : null;
}
