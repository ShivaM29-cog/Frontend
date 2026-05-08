import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  ComplianceRequest,
  ComplianceResponse,
  AuditLogResponse,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ComplianceService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  search(filters: {
    type?: string;
    result?: string;
    entityId?: string;
    startDate?: string;
    endDate?: string;
  } = {}): Observable<ComplianceResponse[]> {
    let params = new HttpParams();
    if (filters.type) params = params.set('type', filters.type);
    if (filters.result) params = params.set('result', filters.result);
    if (filters.entityId) params = params.set('entityId', filters.entityId);
    if (filters.startDate) params = params.set('startDate', filters.startDate);
    if (filters.endDate) params = params.set('endDate', filters.endDate);

    return this.http.get<ComplianceResponse[]>(
      `${this.base}${API_CONFIG.compliance.base}`,
      { params },
    );
  }

  create(request: ComplianceRequest, officerId: number): Observable<ComplianceResponse> {
    const params = new HttpParams().set('officerId', officerId.toString());
    return this.http.post<ComplianceResponse>(
      `${this.base}${API_CONFIG.compliance.base}`,
      request,
      { params },
    );
  }

  update(id: number, request: ComplianceRequest, officerId: number): Observable<ComplianceResponse> {
    const params = new HttpParams().set('officerId', officerId.toString());
    return this.http.put<ComplianceResponse>(
      `${this.base}${API_CONFIG.compliance.base}/${id}`,
      request,
      { params },
    );
  }

  getAuditLogs(): Observable<AuditLogResponse[]> {
    return this.http.get<AuditLogResponse[]>(
      `${this.base}${API_CONFIG.compliance.auditLogs}`,
    );
  }
}
