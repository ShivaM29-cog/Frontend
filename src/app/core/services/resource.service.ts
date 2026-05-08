import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  ResourceRequest,
  ResourceResponse,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ResourceService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getAll(hospitalId?: number): Observable<ResourceResponse[]> {
    let params = new HttpParams();
    if (hospitalId != null) {
      params = params.set('hospitalId', hospitalId.toString());
    }
    return this.http.get<ResourceResponse[]>(
      `${this.base}${API_CONFIG.resources.base}`,
      { params },
    );
  }

  getById(id: number): Observable<ResourceResponse> {
    return this.http.get<ResourceResponse>(
      `${this.base}${API_CONFIG.resources.getById(id)}`,
    );
  }

  create(request: ResourceRequest): Observable<ResourceResponse> {
    return this.http.post<ResourceResponse>(
      `${this.base}${API_CONFIG.resources.base}`,
      request,
    );
  }

  update(id: number, request: ResourceRequest): Observable<ResourceResponse> {
    return this.http.put<ResourceResponse>(
      `${this.base}${API_CONFIG.resources.getById(id)}`,
      request,
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.base}${API_CONFIG.resources.getById(id)}`,
    );
  }
}
