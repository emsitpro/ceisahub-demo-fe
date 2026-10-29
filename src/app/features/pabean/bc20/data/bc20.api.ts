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
import type { Bc20CostComponentResponse } from '@api/models/bc-20-cost-component-response';
import type { ReferenceCodeResponse } from '@api/models/reference-code-response';
import type { Bc20DetailResponse } from '@api/models/bc-20-detail-response';
import type { Bc20BarangRequest } from '@api/models/bc-20-barang-request';
import type { Bc20BarangResponse } from '@api/models/bc-20-barang-response';
import type { Bc20DetailItemResponse } from '@api/models/bc-20-detail-item-response';
import type { UpsertBc20KomponenBiayaRequest } from '@api/models/upsert-bc-20-komponen-biaya-request';

export type Bc20ChildPath = 'documents' | 'packagings' | 'containers' | 'details';

export type Bc20SectionPath = 'header' | 'entities' | 'carrier' | 'transaction' | 'declaration';

export const CHILD_PAGE_SIZE = 20;

@Injectable({ providedIn: 'root' })
export class Bc20Api {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBaseUrl}/api/v1/bc20`;

  list(query: Bc20ListQuery): Observable<PagedResponse<Bc20ListItem>> {
    return this._http.get<PagedResponse<Bc20ListItem>>(this._base, { params: toParams(query) });
  }

  detail(nomorAju: string): Observable<Bc20DetailResponse> {
    return this._http
      .get<{ data: Bc20DetailResponse }>(`${this._base}/${encodeURIComponent(nomorAju)}`)
      .pipe(map((response) => response.data));
  }

  updateSection(nomorAju: string, path: Bc20SectionPath, body: object): Observable<void> {
    return this._http.put<void>(`${this._base}/${encodeURIComponent(nomorAju)}/${path}`, body);
  }

  barang(nomorAju: string, seri: number): Observable<Bc20BarangResponse> {
    return this._http
      .get<{
        data: Bc20BarangResponse;
      }>(`${this._base}/${encodeURIComponent(nomorAju)}/details/${seri}`)
      .pipe(map((response) => response.data));
  }

  createBarang(nomorAju: string, body: Bc20BarangRequest): Observable<Bc20DetailItemResponse> {
    return this._http
      .post<{
        data: Bc20DetailItemResponse;
      }>(`${this._base}/${encodeURIComponent(nomorAju)}/details`, body)
      .pipe(map((response) => response.data));
  }

  updateBarang(nomorAju: string, seri: number, body: Bc20BarangRequest): Observable<void> {
    return this._http.put<void>(
      `${this._base}/${encodeURIComponent(nomorAju)}/details/${seri}`,
      body,
    );
  }

  deleteBarang(nomorAju: string, seri: number): Observable<void> {
    return this._http.delete<void>(`${this._base}/${encodeURIComponent(nomorAju)}/details/${seri}`);
  }

  codes(kind: string): Observable<ReferenceCodeResponse[]> {
    return this._reference(kind);
  }

  incoterms(): Observable<ReferenceCodeResponse[]> {
    return this._reference('incoterms');
  }

  insuranceCodes(): Observable<ReferenceCodeResponse[]> {
    return this._reference('insurance-codes');
  }

  private _reference(path: string): Observable<ReferenceCodeResponse[]> {
    return this._http
      .get<{ data: ReferenceCodeResponse[] }>(`${environment.apiBaseUrl}/api/v1/reference/${path}`)
      .pipe(map((response) => response.data));
  }

  costComponent(nomorAju: string): Observable<Bc20CostComponentResponse> {
    return this._http
      .get<{
        data: Bc20CostComponentResponse;
      }>(`${this._base}/${encodeURIComponent(nomorAju)}/cost-component`)
      .pipe(map((response) => response.data));
  }

  upsertCostComponent(
    nomorAju: string,
    body: UpsertBc20KomponenBiayaRequest,
  ): Observable<Bc20CostComponentResponse> {
    return this._http
      .put<{
        data: Bc20CostComponentResponse;
      }>(`${this._base}/${encodeURIComponent(nomorAju)}/cost-component`, body)
      .pipe(map((response) => response.data));
  }

  children<T>(nomorAju: string, path: Bc20ChildPath, page: number): Observable<PagedResponse<T>> {
    return this._http.get<PagedResponse<T>>(
      `${this._base}/${encodeURIComponent(nomorAju)}/${path}`,
      { params: toParams({ page, pageSize: CHILD_PAGE_SIZE }) },
    );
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
