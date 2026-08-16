import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '@env';
import type { PagedResponse } from '@shared/models/paged-response';
import type { Bc20ListItem, Bc20ListQuery } from '../models/bc20-list.model';
import type {
  Bc20Dashboard,
  Bc20DashboardQuery,
  Bc20StatusSummary,
  Bc20StatusSummaryQuery,
} from '../models/bc20-dashboard.model';

@Injectable({ providedIn: 'root' })
export class Bc20Api {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBaseUrl}/api/v1/bc20`;

  list(query: Bc20ListQuery): Observable<PagedResponse<Bc20ListItem>> {
    return this._http.get<PagedResponse<Bc20ListItem>>(this._base, { params: toParams(query) });
  }

  statusSummary(query: Bc20StatusSummaryQuery): Observable<Bc20StatusSummary> {
    return this._http
      .get<{ data: Bc20StatusSummary }>(`${this._base}/status-summary`, {
        params: toParams(query),
      })
      .pipe(map((response) => response.data));
  }

  dashboard(query: Bc20DashboardQuery): Observable<Bc20Dashboard> {
    return this._http
      .get<{ data: Bc20Dashboard }>(`${this._base}/dashboard`, { params: toParams(query) })
      .pipe(map((response) => response.data));
  }
}

export function toParams<T extends object>(query: T): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params = params.set(key, String(value));
  }
  return params;
}
