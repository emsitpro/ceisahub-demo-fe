import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, finalize, map, shareReplay, throwError } from 'rxjs';
import { environment } from '@env';
import { Session } from './session';
import type { ApiResponse, AuthResponse, ProblemDetails } from './auth.models';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly _http = inject(HttpClient);
  private readonly _session = inject(Session);
  private readonly _base = `${environment.apiBaseUrl}/api/v1/auth`;

  login(email: string, password: string, remember: boolean): Observable<AuthResponse> {
    return this._http
      .post<ApiResponse<AuthResponse>>(`${this._base}/login`, { email, password })
      .pipe(
        map((res) => {
          this._session.signIn(res.data, remember);
          return res.data;
        }),
      );
  }

  refresh(refreshToken: string): Observable<AuthResponse> {
    return this._http
      .post<ApiResponse<AuthResponse>>(`${this._base}/refresh`, { refreshToken })
      .pipe(
        map((res) => {
          this._session.renew(res.data);
          return res.data;
        }),
      );
  }

  private _inFlight: Observable<AuthResponse> | null = null;

  refreshOnce(): Observable<AuthResponse> {
    if (this._inFlight) return this._inFlight;

    const refreshToken = this._session.refreshToken();
    if (!refreshToken) return throwError(() => new Error('No refresh token'));

    this._inFlight = this.refresh(refreshToken).pipe(
      finalize(() => (this._inFlight = null)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this._inFlight;
  }

  signOut(): void {
    const refreshToken = this._session.refreshToken();
    if (refreshToken) {
      this._http.post<void>(`${this._base}/revoke`, { refreshToken }).subscribe({
        error: () => {},
      });
    }
    this._session.signOut();
  }
}

export function problemMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const problem = error.error as ProblemDetails | null;
    if (problem?.title) return problem.title;
    if (error.status === 0) return 'Tidak dapat terhubung ke server.';
  }
  return fallback;
}
