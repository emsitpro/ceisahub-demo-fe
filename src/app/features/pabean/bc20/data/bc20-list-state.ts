import { Injectable, effect, inject, signal } from '@angular/core';
import { Session } from '@core/auth/session';
import { BC20_LIST_DEFAULTS, type Bc20ListQuery } from '../models/bc20-list.model';

@Injectable({ providedIn: 'root' })
export class Bc20ListState {
  private readonly _session = inject(Session);

  readonly query = signal<Bc20ListQuery>({ ...BC20_LIST_DEFAULTS });

  private _userId = this._session.user()?.id ?? null;

  constructor() {
    effect(() => {
      const userId = this._session.user()?.id ?? null;
      if (userId === this._userId) return;

      this._userId = userId;
      this.query.set({ ...BC20_LIST_DEFAULTS });
    });
  }
}
