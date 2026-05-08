import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  AuditRequest,
  AuditResponse,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getAll(status?: string): Observable<AuditResponse[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<AuditResponse[]>(
      `${this.base}${API_CONFIG.audits.base}`,
      { params },
    );
  }

  getById(auditId: number): Observable<AuditResponse> {
    return this.http.get<AuditResponse>(
      `${this.base}${API_CONFIG.audits.getById(auditId)}`,
    );
  }

  create(request: AuditRequest): Observable<AuditResponse> {
    return this.http.post<AuditResponse>(
      `${this.base}${API_CONFIG.audits.base}`,
      request,
    );
  }

  update(auditId: number, request: AuditRequest, requesterId: number): Observable<AuditResponse> {
    const params = new HttpParams().set('requesterId', requesterId.toString());
    return this.http.put<AuditResponse>(
      `${this.base}${API_CONFIG.audits.getById(auditId)}`,
      request,
      { params },
    );
  }
}
