import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '@env';
import { Session } from '@core/auth/session';

export function isOwnApi(url: string): boolean {
  return url.startsWith(`${environment.apiBaseUrl}/api/`);
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Session).accessToken();
  if (!token || !isOwnApi(req.url)) return next(req);

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
