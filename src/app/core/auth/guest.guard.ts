import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from '@core/auth/session';

export const guestGuard: CanActivateFn = () => {
  return inject(Session).isAuthenticated() ? inject(Router).createUrlTree(['/']) : true;
};
