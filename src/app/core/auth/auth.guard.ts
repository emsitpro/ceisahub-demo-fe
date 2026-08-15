import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from '@core/auth/session';

export const authGuard: CanActivateFn = (_route, state) => {
  const session = inject(Session);
  if (session.isAuthenticated()) return true;

  return inject(Router).createUrlTree(['/login'], { queryParams: { next: state.url } });
};
