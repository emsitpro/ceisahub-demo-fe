import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Auth } from './auth.service';
import { Session } from './session';
import { authInterceptor } from '@core/http/auth.interceptor';
import { AUTH, authWith, envelope } from '@testing/auth.fixture';
import { documentWithStorage } from '@testing/storage';

describe('Auth', () => {
  let service: Auth;
  let session: Session;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DOCUMENT,
          useValue: documentWithStorage(),
        },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(Auth);
    session = TestBed.inject(Session);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('stores the session on a successful login', () => {
    service.login('superadmin@ceisahub.id', 'secret', true).subscribe();

    const req = http.expectOne('/api/v1/auth/login');
    expect(req.request.body).toEqual({ email: 'superadmin@ceisahub.id', password: 'secret' });
    req.flush(envelope(AUTH));

    expect(session.isAuthenticated()).toBe(true);
    expect(session.accessToken()).toBe('access-1');
  });

  it('revokes with the bearer token still attached, then clears the session', () => {
    session.signIn(AUTH, true);

    service.signOut();

    const req = http.expectOne('/api/v1/auth/revoke');
    expect(req.request.headers.get('Authorization')).toBe('Bearer access-1');
    expect(req.request.body).toEqual({ refreshToken: 'refresh-1' });

    expect(session.isAuthenticated()).toBe(false);
    req.flush(null);
  });

  it('clears the session even when the revoke call fails', () => {
    session.signIn(AUTH, true);

    service.signOut();

    http.expectOne('/api/v1/auth/revoke').flush(null, { status: 500, statusText: 'Server Error' });
    expect(session.isAuthenticated()).toBe(false);
  });

  it('skips the network call when there is nothing to revoke', () => {
    service.signOut();

    http.expectNone('/api/v1/auth/revoke');
    expect(session.isAuthenticated()).toBe(false);
  });

  it('refreshes only once for concurrent callers', () => {
    session.signIn(AUTH, true);

    let first: string | undefined;
    let second: string | undefined;
    service.refreshOnce().subscribe((r) => (first = r.accessToken));
    service.refreshOnce().subscribe((r) => (second = r.accessToken));

    const req = http.expectOne('/api/v1/auth/refresh');
    expect(req.request.body).toEqual({ refreshToken: 'refresh-1' });
    req.flush(envelope(authWith({ accessToken: 'access-2', refreshToken: 'refresh-2' })));

    expect(first).toBe('access-2');
    expect(second).toBe('access-2');
    expect(session.accessToken()).toBe('access-2');
  });

  it('allows a new refresh once the previous one settled', () => {
    session.signIn(AUTH, true);

    service.refreshOnce().subscribe();
    http
      .expectOne('/api/v1/auth/refresh')
      .flush(envelope(authWith({ accessToken: 'access-2', refreshToken: 'refresh-2' })));

    service.refreshOnce().subscribe();
    const second = http.expectOne('/api/v1/auth/refresh');
    expect(second.request.body).toEqual({ refreshToken: 'refresh-2' });
    second.flush(envelope(authWith({ accessToken: 'access-3', refreshToken: 'refresh-3' })));

    expect(session.accessToken()).toBe('access-3');
  });
});
