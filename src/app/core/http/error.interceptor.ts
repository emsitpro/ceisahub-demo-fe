import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { Session } from '@core/auth/session';
import { Auth } from '@core/auth/auth.service';
import { isOwnApi } from './auth.interceptor';

function isAuthEndpoint(url: string): boolean {
  return url.includes('/api/v1/auth/');
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(Session);
  const auth = inject(Auth);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: unknown) => {
      const is401 =
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        isOwnApi(req.url) &&
        !isAuthEndpoint(req.url);

      if (!is401) return throwError(() => error);

      const endSession = () => {
        session.signOut();
        void router.navigate(['/login'], { queryParams: { next: router.url } });
      };

      return auth.refreshOnce().pipe(
        catchError(() => {
          endSession();
          return throwError(() => error);
        }),
        switchMap((renewed) =>
          next(req.clone({ setHeaders: { Authorization: `Bearer ${renewed.accessToken}` } })).pipe(
            catchError((replayError: unknown) => {
              if (replayError instanceof HttpErrorResponse && replayError.status === 401) {
                endSession();
              }
              return throwError(() => replayError);
            }),
          ),
        ),
      );
    }),
  );
};
