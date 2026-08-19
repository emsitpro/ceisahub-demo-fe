import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/signup/signup').then((m) => m.Signup),
  },
];
