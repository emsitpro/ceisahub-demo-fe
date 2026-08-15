import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { Session } from './session';
import { AUTH, authWith } from '@testing/auth.fixture';
import { makeStorage } from '@testing/storage';

let local: Storage;
let tab: Storage;

function create(defaultView: unknown = { localStorage: local, sessionStorage: tab }): Session {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [{ provide: DOCUMENT, useValue: { defaultView } }],
  });
  return TestBed.inject(Session);
}

describe('Session', () => {
  beforeEach(() => {
    local = makeStorage();
    tab = makeStorage();
  });

  it('starts unauthenticated', () => {
    expect(create().isAuthenticated()).toBe(false);
  });

  it('remembers across restarts when asked', () => {
    create().signIn(AUTH, true);

    expect(local.getItem('ceisahub-access-token')).toBe('access-1');
    expect(tab.getItem('ceisahub-access-token')).toBeNull();
    expect(create().isAuthenticated()).toBe(true);
  });

  it('keeps the session to the tab when not asked to remember', () => {
    create().signIn(AUTH, false);

    expect(tab.getItem('ceisahub-access-token')).toBe('access-1');
    expect(local.getItem('ceisahub-access-token')).toBeNull();
  });

  it('does not leave a remembered token behind on the next sign-in', () => {
    create().signIn(AUTH, true);
    create().signIn(authWith({ accessToken: 'access-2' }), false);

    expect(local.getItem('ceisahub-access-token')).toBeNull();
    expect(tab.getItem('ceisahub-access-token')).toBe('access-2');
  });

  it('clears both stores on sign out', () => {
    const session = create();
    session.signIn(AUTH, true);
    session.signOut();

    expect(session.isAuthenticated()).toBe(false);
    expect(local.getItem('ceisahub-access-token')).toBeNull();
    expect(tab.getItem('ceisahub-access-token')).toBeNull();
    expect(create().isAuthenticated()).toBe(false);
  });

  it('exposes the signed-in user', () => {
    const session = create();
    session.signIn(AUTH, true);

    expect(session.user()?.username).toBe('superadmin');
    expect(session.user()?.role).toBe('superadmin');
  });

  it('survives a corrupt stored user instead of crashing on boot', () => {
    local.setItem('ceisahub-access-token', 'access-1');
    local.setItem('ceisahub-user', '{not json');

    const session = create();
    expect(session.isAuthenticated()).toBe(true);
    expect(session.user()).toBeNull();
  });

  it('replaces tokens on renew without moving to the other storage', () => {
    const session = create();
    session.signIn(AUTH, false);
    session.renew(authWith({ accessToken: 'access-2', refreshToken: 'refresh-2' }));

    expect(session.accessToken()).toBe('access-2');
    expect(tab.getItem('ceisahub-access-token')).toBe('access-2');
    expect(local.getItem('ceisahub-access-token')).toBeNull();
  });

  it('is unauthenticated and inert without a window (SSR)', () => {
    const session = create(undefined);

    expect(session.isAuthenticated()).toBe(false);
    expect(() => session.signIn(AUTH, true)).not.toThrow();
    expect(() => session.signOut()).not.toThrow();
  });
});
