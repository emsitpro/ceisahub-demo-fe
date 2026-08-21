import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'perusahaan',
    pathMatch: 'full',
    loadComponent: () => import('./pages/companies/companies-list').then((m) => m.CompaniesList),
  },
  {
    path: 'perusahaan/:id',
    loadComponent: () =>
      import('./pages/approval/company-approval').then((m) => m.CompanyApproval),
  },
];
