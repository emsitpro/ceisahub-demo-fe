import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/list/bc20-list').then((m) => m.Bc20List),
  },
  {
    path: 'upload',
    loadComponent: () => import('./pages/upload/bc20-upload').then((m) => m.Bc20Upload),
  },
  {
    path: ':nomorAju',
    loadComponent: () => import('@shared/ui/placeholder').then((m) => m.Placeholder),
  },
];
