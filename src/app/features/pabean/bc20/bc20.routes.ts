import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/list/bc20-list').then((m) => m.Bc20List),
  },
  {
    path: 'upload',
    data: { crumb: 'Upload Data' },
    loadComponent: () => import('./pages/upload/bc20-upload').then((m) => m.Bc20Upload),
  },
  {
    path: ':nomorAju/barang',
    data: { crumb: 'Barang' },
    loadComponent: () => import('./pages/barang/bc20-barang-form').then((m) => m.Bc20BarangForm),
  },
  {
    path: ':nomorAju/barang/:seri',
    data: { crumb: 'Barang' },
    loadComponent: () => import('./pages/barang/bc20-barang-form').then((m) => m.Bc20BarangForm),
  },
  {
    path: ':nomorAju',
    data: { crumb: 'Perekaman Dokumen' },
    loadComponent: () => import('./pages/detail/bc20-detail').then((m) => m.Bc20Detail),
  },
];
