import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '@env';
import { toParams } from '@shared/http/params';
import type { PagedResponse } from '@shared/models/paged-response';
import type { Bc20ListItem, Bc20ListQuery } from '../models/bc20-list.model';
import type {
  Bc20Dashboard,
  Bc20DashboardQuery,
  Bc20StatusSummary,
  Bc20StatusSummaryQuery,
} from '../models/bc20-dashboard.model';
import type { Bc20ImportReport, Bc20ImportResult } from '../models/bc20-import.model';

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

  downloadTemplate(sample: boolean): Observable<HttpResponse<Blob>> {
    return this._http.get(`${this._base}/import-template/download`, {
      params: toParams({ sample }),
      responseType: 'blob',
      observe: 'response',
    });
  }

  validateExcel(file: File): Observable<Bc20ImportReport> {
    return this._http
      .post<{ data: Bc20ImportReport }>(`${this._base}/import-excel/validate`, fileBody(file))
      .pipe(map((response) => response.data));
  }

  importExcel(file: File): Observable<Bc20ImportResult> {
    return this._http
      .post<{ data: Bc20ImportResult }>(`${this._base}/import-excel`, fileBody(file))
      .pipe(map((response) => response.data));
  }
}

function fileBody(file: File): FormData {
  const body = new FormData();
  body.append('file', file);
  return body;
}
