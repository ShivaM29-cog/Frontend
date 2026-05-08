import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  DashboardSummary,
  ReportRequest,
  ReportResponse,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ReportingService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(
      `${this.base}${API_CONFIG.reports.dashboard}`,
    );
  }

  generateReport(request: ReportRequest, userId: number): Observable<ReportResponse> {
    const params = new HttpParams().set('userId', userId.toString());
    return this.http.post<ReportResponse>(
      `${this.base}${API_CONFIG.reports.base}`,
      request,
      { params },
    );
  }

  getAllReports(): Observable<ReportResponse[]> {
    return this.http.get<ReportResponse[]>(
      `${this.base}${API_CONFIG.reports.base}`,
    );
  }

  getReportById(id: number): Observable<ReportResponse> {
    return this.http.get<ReportResponse>(
      `${this.base}${API_CONFIG.reports.getById(id)}`,
    );
  }

  deleteReport(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.base}${API_CONFIG.reports.getById(id)}`,
    );
  }
}
