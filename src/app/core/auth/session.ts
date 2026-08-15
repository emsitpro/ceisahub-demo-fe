import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import type { AuthResponse } from './auth.models';

const ACCESS_KEY = 'ceisahub-access-token';
const REFRESH_KEY = 'ceisahub-refresh-token';
const USER_KEY = 'ceisahub-user';

export interface SessionUser {
  id: number;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  role: string;
  forcePasswordReset: boolean;
}

@Injectable({ providedIn: 'root' })
export class Session {
  private readonly _window = inject(DOCUMENT).defaultView;
  private readonly _local = this._window?.localStorage ?? null;
  private readonly _sessionStore = this._window?.sessionStorage ?? null;

  private readonly _accessToken = signal<string | null>(this.read(ACCESS_KEY));
  private readonly _refreshToken = signal<string | null>(this.read(REFRESH_KEY));
  private readonly _user = signal<SessionUser | null>(this.readUser());

  readonly accessToken = this._accessToken.asReadonly();
  readonly refreshToken = this._refreshToken.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._accessToken() !== null);

  signIn(auth: AuthResponse, remember: boolean): void {
    const user: SessionUser = {
      id: auth.id,
      email: auth.email,
      username: auth.username,
      firstName: auth.firstName,
      lastName: auth.lastName,
      role: auth.role,
      forcePasswordReset: auth.forcePasswordReset,
    };
    this._accessToken.set(auth.accessToken);
    this._refreshToken.set(auth.refreshToken);
    this._user.set(user);

    const store = remember ? this._local : this._sessionStore;
    this.clearStores();
    store?.setItem(ACCESS_KEY, auth.accessToken);
    store?.setItem(REFRESH_KEY, auth.refreshToken);
    store?.setItem(USER_KEY, JSON.stringify(user));
  }

  renew(auth: AuthResponse): void {
    this._accessToken.set(auth.accessToken);
    this._refreshToken.set(auth.refreshToken);
    const store = this._local?.getItem(ACCESS_KEY) ? this._local : this._sessionStore;
    store?.setItem(ACCESS_KEY, auth.accessToken);
    store?.setItem(REFRESH_KEY, auth.refreshToken);
  }

  signOut(): void {
    this._accessToken.set(null);
    this._refreshToken.set(null);
    this._user.set(null);
    this.clearStores();
  }

  private clearStores(): void {
    for (const store of [this._local, this._sessionStore]) {
      for (const key of [ACCESS_KEY, REFRESH_KEY, USER_KEY]) store?.removeItem(key);
    }
  }

  private read(key: string): string | null {
    return this._local?.getItem(key) ?? this._sessionStore?.getItem(key) ?? null;
  }

  private readUser(): SessionUser | null {
    const raw = this.read(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as SessionUser;
    } catch {
      return null;
    }
  }
}
