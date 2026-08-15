import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from '@core/auth/session';
import { isPlatformServer } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';

export const authGuard: CanActivateFn = (_route, state) => {
  if (isPlatformServer(inject(PLATFORM_ID))) return true;

  const session = inject(Session);
  if (session.isAuthenticated()) return true;

  return inject(Router).createUrlTree(['/login'], { queryParams: { next: state.url } });
};
