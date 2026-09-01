import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, finalize, map, shareReplay } from 'rxjs';
import { environment } from '@env';
import { Session } from './session';
import type { ApiResponse, AuthResponse } from './auth.models';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly _http = inject(HttpClient);
  private readonly _session = inject(Session);
  private readonly _base = `${environment.apiBaseUrl}/api/v1/auth`;

  login(email: string, password: string, remember: boolean): Observable<AuthResponse> {
    return this._http
      .post<ApiResponse<AuthResponse>>(
        `${this._base}/login`,
        { email, password },
        { withCredentials: true },
      )
      .pipe(
        map((res) => {
          this._session.signIn(res.data, remember);
          return res.data;
        }),
      );
  }

  refresh(): Observable<AuthResponse> {
    return this._http
      .post<ApiResponse<AuthResponse>>(`${this._base}/refresh`, null, { withCredentials: true })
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

    this._inFlight = this.refresh().pipe(
      finalize(() => (this._inFlight = null)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this._inFlight;
  }

  signOut(): void {
    if (this._session.isAuthenticated()) {
      this._http
        .post<void>(`${this._base}/revoke`, null, { withCredentials: true })
        .subscribe({ error: () => {} });
    }
    this._session.signOut();
  }
}
