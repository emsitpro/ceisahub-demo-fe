import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '@env';
import { toParams } from '@shared/http/params';
import type { PagedResponse } from '@shared/models/paged-response';
import type { Company, CompanyDetail, CompanyListQuery } from '../models/company.model';

@Injectable({ providedIn: 'root' })
export class CompaniesApi {
  private readonly _http = inject(HttpClient);
  private readonly _base = `${environment.apiBaseUrl}/api/v1/companies`;

  list(query: CompanyListQuery): Observable<PagedResponse<Company>> {
    return this._http.get<PagedResponse<Company>>(this._base, { params: toParams(query) });
  }

  detail(companyId: number): Observable<CompanyDetail> {
    return this._http
      .get<{ data: CompanyDetail }>(`${this._base}/${companyId}`)
      .pipe(map((response) => response.data));
  }
  approve(companyId: number, expiredDate: string): Observable<unknown> {
    return this._http.put(`${this._base}/${companyId}/approve`, { expiredDate });
  }

  reject(companyId: number, reason: string): Observable<unknown> {
    return this._http.put(`${this._base}/${companyId}/reject`, { reason });
  }
}
