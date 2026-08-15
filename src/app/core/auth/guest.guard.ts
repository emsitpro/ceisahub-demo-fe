import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from '@core/auth/session';

export const guestGuard: CanActivateFn = () => {
  if (isPlatformServer(inject(PLATFORM_ID))) return true;

  return inject(Session).isAuthenticated() ? inject(Router).createUrlTree(['/']) : true;
};
