import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from './session';
import { isSuperAdmin } from '@layout/nav';

export const adminHomeGuard: CanActivateFn = () => {
  const session = inject(Session);
  if (!isSuperAdmin(session.user()?.role)) return true;

  return inject(Router).createUrlTree(['/admin']);
};
