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
      { label: 'Home', icon: 'lucideHouse', link: '/admin' },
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
        icon: 'lucideFormInput',
        badge: 9,
        children: [
          { label: 'Impor · BC 2.0', link: '/pabean/bc20' },
          { label: 'Ekspor · BC 3.0', link: '/pabean/bc30' },
        ],
      },
    ],
  },
  {
    label: 'LAPORAN',
    items: [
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
          { label: 'Penjual / Pengirim', link: '/master/penjual' },
          { label: 'PPJK', link: '/master/ppjk' },
          { label: 'Billing', link: '/master/billing' },
          { label: 'Nomor Urut Aju', link: '/master/nomor-aju' },
        ],
      },
      { label: 'Referensi Pabean', icon: 'lucideBookOpen', link: '/referensi' },
    ],
  },
  {
    label: 'ADMINISTRASI',
    items: [
      {
        label: 'Pengguna',
        icon: 'lucideUsers',
        children: [
          { label: 'Daftar User', link: '/admin/user' },
          { label: 'Hak Akses', link: '/admin/hak-akses' },
        ],
      },
      {
        label: 'Log & Audit',
        icon: 'lucideEye',
        children: [
          { label: 'Log Aktivitas', link: '/admin/log-activity' },
          { label: 'Log API (CEISA)', link: '/admin/log-api' },
        ],
      },
      {
        label: 'Pengaturan',
        icon: 'lucideSettings',
        children: [
          { label: 'Profil Perusahaan', link: '/pengaturan/profil' },
          { label: 'Template General Report', link: '/pengaturan/profiling' },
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
