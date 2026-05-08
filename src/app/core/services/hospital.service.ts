import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  HospitalRequest,
  HospitalResponse,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class HospitalService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getAll(): Observable<HospitalResponse[]> {
    return this.http.get<HospitalResponse[]>(
      `${this.base}${API_CONFIG.hospitals.base}`,
    );
  }

  getById(id: number): Observable<HospitalResponse> {
    return this.http.get<HospitalResponse>(
      `${this.base}${API_CONFIG.hospitals.getById(id)}`,
    );
  }

  search(query: string): Observable<HospitalResponse[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<HospitalResponse[]>(
      `${this.base}${API_CONFIG.hospitals.search}`,
      { params },
    );
  }

  create(request: HospitalRequest): Observable<HospitalResponse> {
    return this.http.post<HospitalResponse>(
      `${this.base}${API_CONFIG.hospitals.base}`,
      request,
    );
  }

  update(id: number, request: HospitalRequest): Observable<HospitalResponse> {
    return this.http.put<HospitalResponse>(
      `${this.base}${API_CONFIG.hospitals.getById(id)}`,
      request,
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.base}${API_CONFIG.hospitals.getById(id)}`,
    );
  }
}
