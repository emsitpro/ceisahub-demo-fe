import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('@shared/ui/placeholder').then((m) => m.Placeholder),
  },
  {
    path: ':id',
    loadComponent: () => import('@shared/ui/placeholder').then((m) => m.Placeholder),
  },
];
