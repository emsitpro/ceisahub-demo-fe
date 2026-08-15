import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Session } from '@core/auth/session';
import { authInterceptor } from './auth.interceptor';
import { errorInterceptor } from './error.interceptor';
import { AUTH, authWith, envelope } from '@testing/auth.fixture';
import { documentWithStorage } from '@testing/storage';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: Session;
  let router: Router;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DOCUMENT,
          useValue: documentWithStorage(),
        },
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(Session);
    router = TestBed.inject(Router);
    session.signIn(AUTH, true);
  });

  afterEach(() => backend.verify());

  it('refreshes on 401 and replays the request with the new token', () => {
    let result: unknown;
    http.get('/api/v1/bc20').subscribe((r) => (result = r));

    const first = backend.expectOne('/api/v1/bc20');
    expect(first.request.headers.get('Authorization')).toBe('Bearer access-1');
    first.flush(null, { status: 401, statusText: 'Unauthorized' });

    backend
      .expectOne('/api/v1/auth/refresh')
      .flush(envelope(authWith({ accessToken: 'access-2', refreshToken: 'refresh-2' })));

    const replayed = backend.expectOne('/api/v1/bc20');
    expect(replayed.request.headers.get('Authorization')).toBe('Bearer access-2');
    replayed.flush({ data: 'ok' });

    expect(result).toEqual({ data: 'ok' });
    expect(session.isAuthenticated()).toBe(true);
  });

  it('signs out and redirects when the refresh itself fails', () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    let failed = false;
    http.get('/api/v1/bc20').subscribe({ error: () => (failed = true) });

    backend.expectOne('/api/v1/bc20').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne('/api/v1/auth/refresh')
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(failed).toBe(true);
    expect(session.isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login'], expect.objectContaining({}));
  });

  it('never tries to refresh the auth endpoints themselves', () => {
    let failed = false;
    http.post('/api/v1/auth/login', {}).subscribe({ error: () => (failed = true) });

    backend
      .expectOne('/api/v1/auth/login')
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    backend.expectNone('/api/v1/auth/refresh');
    expect(failed).toBe(true);
  });

  it('leaves a 401 from somewhere else alone', () => {
    let failed = false;
    http.get('https://third-party.example/data').subscribe({ error: () => (failed = true) });

    const req = backend.expectOne('https://third-party.example/data');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush(null, { status: 401, statusText: 'Unauthorized' });

    backend.expectNone('/api/v1/auth/refresh');
    expect(failed).toBe(true);
  });

  it('refreshes once for a burst of 401s and replays them all', () => {
    const results: string[] = [];
    http.get<string>('/api/v1/bc20').subscribe((r) => results.push(r));
    http.get<string>('/api/v1/bc20/dashboard').subscribe((r) => results.push(r));

    backend.expectOne('/api/v1/bc20').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne('/api/v1/bc20/dashboard')
      .flush(null, { status: 401, statusText: 'Unauthorized' });

    backend
      .expectOne('/api/v1/auth/refresh')
      .flush(envelope(authWith({ accessToken: 'access-2', refreshToken: 'refresh-2' })));

    backend.expectOne('/api/v1/bc20').flush('list');
    backend.expectOne('/api/v1/bc20/dashboard').flush('dashboard');

    expect(results.sort()).toEqual(['dashboard', 'list']);
    expect(session.accessToken()).toBe('access-2');
  });

  it('keeps the session when the replayed request fails for a non-auth reason', () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    let status = 0;
    http.get('/api/v1/bc20').subscribe({ error: (e: { status: number }) => (status = e.status) });

    backend.expectOne('/api/v1/bc20').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne('/api/v1/auth/refresh')
      .flush(envelope(authWith({ accessToken: 'access-2', refreshToken: 'refresh-2' })));
    backend.expectOne('/api/v1/bc20').flush(null, { status: 400, statusText: 'Bad Request' });

    expect(status).toBe(400);
    expect(session.isAuthenticated()).toBe(true);
    expect(session.accessToken()).toBe('access-2');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('signs out when the replay is rejected a second time', () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    http.get('/api/v1/bc20').subscribe({ error: () => undefined });

    backend.expectOne('/api/v1/bc20').flush(null, { status: 401, statusText: 'Unauthorized' });
    backend
      .expectOne('/api/v1/auth/refresh')
      .flush(envelope(authWith({ accessToken: 'access-2', refreshToken: 'refresh-2' })));
    backend.expectOne('/api/v1/bc20').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(session.isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalled();
  });

  it('passes non-401 failures straight through', () => {
    let status = 0;
    http.get('/api/v1/bc20').subscribe({ error: (e: { status: number }) => (status = e.status) });

    backend.expectOne('/api/v1/bc20').flush(null, { status: 500, statusText: 'Server Error' });

    backend.expectNone('/api/v1/auth/refresh');
    expect(status).toBe(500);
    expect(session.isAuthenticated()).toBe(true);
  });
});
