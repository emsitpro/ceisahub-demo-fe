import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '@env';

export interface RegisterCompany {
  companyName: string;
  picName: string;
  picEmail: string;
}

@Injectable({ providedIn: 'root' })
export class SignupApi {
  private readonly _http = inject(HttpClient);

  register(body: RegisterCompany): Observable<string | null> {
    return this._http
      .post<{ message: string | null }>(
        `${environment.apiBaseUrl}/api/v1/companies/register`,
        body,
      )
      .pipe(map((response) => response.message));
  }
}
