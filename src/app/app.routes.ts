import { Routes } from '@angular/router';
import { Shell } from '@layout/shell';
import { authGuard } from '@core/auth/auth.guard';
import { guestGuard } from '@core/auth/guest.guard';
import { adminHomeGuard } from '@core/auth/admin-home.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadChildren: () => import('@features/auth/auth.routes').then((m) => m.routes),
  },
  {
    path: 'daftar',
    canActivate: [guestGuard],
    loadChildren: () => import('@features/auth/signup.routes').then((m) => m.routes),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        canActivate: [adminHomeGuard],
        loadChildren: () => import('@features/home/home.routes').then((m) => m.routes),
      },
      {
        path: 'admin',
        loadChildren: () => import('@features/admin/admin.routes').then((m) => m.routes),
      },
      {
        path: 'pabean/bc20',
        loadChildren: () => import('@features/pabean/bc20/bc20.routes').then((m) => m.routes),
      },
      {
        path: '**',
        loadComponent: () => import('@shared/ui/placeholder').then((m) => m.Placeholder),
      },
    ],
  },
];
