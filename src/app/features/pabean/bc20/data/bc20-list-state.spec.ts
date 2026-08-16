import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { Session } from '@core/auth/session';
import { AUTH, authWith } from '@testing/auth.fixture';
import { documentWithStorage } from '@testing/storage';
import { Bc20ListState } from './bc20-list-state';

function create(): { state: Bc20ListState; session: Session } {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [{ provide: DOCUMENT, useValue: documentWithStorage() }],
  });
  return { state: TestBed.inject(Bc20ListState), session: TestBed.inject(Session) };
}

describe('Bc20ListState', () => {
  let state: Bc20ListState;
  let session: Session;

  beforeEach(() => {
    ({ state, session } = create());
    session.signIn(AUTH, false);
    TestBed.tick();
  });

  it('keeps the query across navigation', () => {
    state.query.update((q) => ({ ...q, status: '120', page: 3 }));
    TestBed.tick();

    expect(state.query().status).toBe('120');
    expect(state.query().page).toBe(3);
  });

  it('drops the filter on sign-out, so it does not greet the next user', () => {
    state.query.update((q) => ({ ...q, searchNomorAju: '203239' }));

    session.signOut();
    TestBed.tick();

    expect(state.query().searchNomorAju).toBeUndefined();
    expect(state.query().page).toBe(1);
  });

  it('drops the filter when a different user signs in without a reload', () => {
    state.query.update((q) => ({ ...q, searchNomorAju: '203239' }));

    session.signIn(authWith({ id: AUTH.id + 1 }), false);
    TestBed.tick();

    expect(state.query().searchNomorAju).toBeUndefined();
  });

  it('leaves the query alone when the same user is refreshed', () => {
    state.query.update((q) => ({ ...q, searchNomorAju: '203239' }));

    session.signIn(authWith({ id: AUTH.id }), false);
    TestBed.tick();

    expect(state.query().searchNomorAju).toBe('203239');
  });
});
