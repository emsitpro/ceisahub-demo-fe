import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { HlmEmptyImports } from '@spartan-ng/helm/empty';
import { problemMessage } from '@shared/validation/problem';
import { formatLongDate, formatRelative } from '@shared/format/format';
import { CompaniesApi } from '../../data/companies.api';
import { expiringSoonest } from '../../models/expiry';
import type { Company } from '../../models/company.model';
import { HlmButtonImports } from '@spartan-ng/helm/button';

const DUMMY_HINT = 'Angka contoh, datanya belum tersedia';

const DUMMY = {
  pendingSub: 'tertua 2 hari',
  pendingBar: '42%',
  approved: '11',
  approvedSub: '+4 vs Juli',
  approvedBar: '78%',
  rejected: '2',
  rejectedSub: 'NPWP tidak sesuai',
  rejectedBar: '18%',
  activeBar: '92%',
  log: [
    { who: 'SUPER ADMIN', act: 'menyetujui', obj: 'PT. KEMIRA NITYATAMA', when: 'Hari ini · 10:22' },
    { who: 'SUPER ADMIN', act: 'menolak', obj: 'BDPINT', when: 'Kemarin · 16:40' },
    { who: 'Sistem', act: 'menerima pendaftaran', obj: 'PT. TECHNOMED ASIA', when: 'Kemarin · 09:12' },
    {
      who: 'SUPER ADMIN',
      act: 'memperpanjang',
      obj: 'PT ELWILIS MITRA SEJAHTERA',
      when: '13 Agu · 14:05',
    },
  ],
};

const URGENT_AFTER_DAYS = 2;

interface AdminCard {
  label: string;
  value: string;
  valueDummy: boolean;
  sub: string;
  subDummy: boolean;
  color: string;
  bar: string;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [HlmSpinner, HlmEmptyImports, HlmButtonImports],
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard {
  private readonly _api = inject(CompaniesApi);
  private readonly _router = inject(Router);

  protected readonly dummyHint = DUMMY_HINT;
  protected readonly activityLog = DUMMY.log;
  protected readonly today = formatLongDate(new Date());
  protected readonly relative = formatRelative;
  protected readonly isoDate = isoDate;

  protected readonly awaiting = rxResource({
    params: () => ({ status: 'AWAITING_APPROVE', page: 1, pageSize: 3 }),
    stream: ({ params }) => this._api.list(params),
  });

  protected readonly approved = rxResource({
    params: () => ({ status: 'APPROVED', page: 1, pageSize: 100 }),
    stream: ({ params }) => this._api.list(params),
  });

  protected readonly queue = computed(() => this.awaiting.value()?.data ?? []);
  protected readonly awaitingTotal = computed(() => this.awaiting.value()?.meta.totalCount);
  protected readonly activeTotal = computed(() => this.approved.value()?.meta.totalCount);

  protected readonly expiring = computed(() =>
    expiringSoonest(this.approved.value()?.data ?? [], 5),
  );

  protected readonly cards = computed<AdminCard[]>(() => [
    {
      label: 'Menunggu persetujuan',
      value: count(this.awaitingTotal()),
      valueDummy: false,
      sub: DUMMY.pendingSub,
      subDummy: true,
      color: 'var(--warn)',
      bar: DUMMY.pendingBar,
    },
    {
      label: 'Disetujui bulan ini',
      value: DUMMY.approved,
      valueDummy: true,
      sub: DUMMY.approvedSub,
      subDummy: true,
      color: 'var(--ok)',
      bar: DUMMY.approvedBar,
    },
    {
      label: 'Ditolak bulan ini',
      value: DUMMY.rejected,
      valueDummy: true,
      sub: DUMMY.rejectedSub,
      subDummy: true,
      color: 'var(--danger)',
      bar: DUMMY.rejectedBar,
    },
    {
      label: 'Perusahaan aktif',
      value: count(this.activeTotal()),
      valueDummy: false,
      sub: `${this.expiring().length} akan kedaluwarsa`,
      subDummy: false,
      color: 'var(--brand)',
      bar: DUMMY.activeBar,
    },
  ]);

  protected readonly error = computed(() => {
    const failure = this.awaiting.error() ?? this.approved.error();
    return failure ? problemMessage(failure, 'Gagal memuat data perusahaan.') : null;
  });

  protected urgentColor(registeredAt: string | null): string {
    if (!registeredAt) return 'var(--text-3)';
    const age = Date.now() - Date.parse(registeredAt);
    return age >= URGENT_AFTER_DAYS * 86_400_000 ? 'var(--danger)' : 'var(--text-3)';
  }

  protected goCompanies(): void {
    void this._router.navigate(['/admin/perusahaan']);
  }

  protected review(company: Company): void {
    void this._router.navigate(['/admin/perusahaan', company.id]);
  }
}

function count(value: number | undefined): string {
  return value === undefined ? '—' : String(value);
}

function isoDate(value: string | null | undefined): string {
  return /^d{4}-d{2}-d{2}/.exec(value ?? '')?.[0] ?? '—';
}
