export interface NavChild {
  label: string;
  link?: string;
}

export interface NavItem {
  label: string;
  icon: string;
  badge?: number;
  link?: string;
  children?: NavChild[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const ADMIN_NAV: NavGroup[] = [
  {
    label: 'MENU UTAMA',
    items: [
      { label: 'Home', icon: 'lucideHouse', link: '/' },
      {
        label: 'Admin Panel',
        icon: 'lucideUsers',
        badge: 3,
        children: [{ label: 'Daftar Perusahaan', link: '/admin/perusahaan' }],
      },
    ],
  },
];

export const TENANT_NAV: NavGroup[] = [
  {
    label: 'KERJA HARIAN',
    items: [
      { label: 'Home', icon: 'lucideHouse', link: '/' },
      {
        label: 'Dokumen Pabean',
        icon: 'lucideCircleArrowDown',
        badge: 9,
        children: [
          { label: 'Doc. Impor (BC 2.0)', link: '/pabean/bc20' },
          { label: 'Doc. Ekspor (BC 3.0)', link: '/pabean/bc30' },
        ],
      },
      {
        label: 'Laporan',
        icon: 'lucideFileText',
        children: [
          { label: 'General Report', link: '/laporan/general' },
          { label: 'MITA (PIB)', link: '/laporan/mita' },
          { label: 'Laporan Tersimpan', link: '/laporan/tersimpan' },
        ],
      },
    ],
  },
  {
    label: 'DATA',
    items: [
      {
        label: 'Data Master',
        icon: 'lucideList',
        children: [
          { label: 'Billing', link: '/master/billing' },
          { label: 'Penjual / Pengirim', link: '/master/penjual' },
          { label: 'Nomor Urut Aju', link: '/master/nomor-aju' },
          { label: 'PPJK', link: '/master/ppjk' },
        ],
      },
      {
        label: 'Referensi Pabean',
        icon: 'lucideBookOpen',
        children: [
          { label: 'Kantor', link: '/referensi/kantor' },
          { label: 'Negara & Pelabuhan', link: '/referensi/negara' },
          { label: 'Valuta & Tarif', link: '/referensi/valuta' },
          { label: 'Semua referensi (32) →', link: '/referensi' },
        ],
      },
    ],
  },
  {
    label: 'ADMINISTRASI',
    items: [
      {
        label: 'Pengguna & Log',
        icon: 'lucideUsers',
        children: [
          { label: 'Daftar User', link: '/admin/user' },
          { label: 'Log Activity', link: '/admin/log-activity' },
          { label: 'Log API', link: '/admin/log-api' },
        ],
      },
      {
        label: 'Pengaturan',
        icon: 'lucideSettings',
        children: [
          { label: 'Profil Perusahaan', link: '/pengaturan/profil' },
          { label: 'Profiling General Report', link: '/pengaturan/profiling' },
        ],
      },
    ],
  },
];

export function isSuperAdmin(role: string | undefined): boolean {
  return role?.toLowerCase() === 'superadmin';
}

export function navFor(role: string | undefined): NavGroup[] {
  return isSuperAdmin(role) ? ADMIN_NAV : TENANT_NAV;
}
