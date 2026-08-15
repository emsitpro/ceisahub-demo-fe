import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/list/bc20-list').then((m) => m.Bc20List),
  },
  {
    path: ':nomorAju',
    loadComponent: () => import('@shared/ui/placeholder').then((m) => m.Placeholder),
  },
];
