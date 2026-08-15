import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env';
import type { PagedResponse } from '@shared/models/paged-response';
import type { Bc20ListItem, Bc20ListQuery } from '../models/bc20-list.model';

@Injectable({ providedIn: 'root' })
export class Bc20Api {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBaseUrl}/api/v1/bc20`;

  list(query: Bc20ListQuery): Observable<PagedResponse<Bc20ListItem>> {
    return this._http.get<PagedResponse<Bc20ListItem>>(this._base, { params: toParams(query) });
  }
}

export function toParams(query: Bc20ListQuery): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params = params.set(key, String(value));
  }
  return params;
}
