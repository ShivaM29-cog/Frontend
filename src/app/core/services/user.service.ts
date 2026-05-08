import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  UserResponse,
  UserStatusRequest,
  UserProfileUpdateRequest,
  UserProfileResponse,
  DocumentUploadRequest,
  DocumentResponse,
  DoctorSearchDTO,
  User,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getAll(status?: string): Observable<UserResponse[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<UserResponse[]>(
      `${this.base}${API_CONFIG.users.base}`,
      { params },
    );
  }

  getById(id: number): Observable<User> {
    return this.http.get<User>(
      `${this.base}${API_CONFIG.users.getById(id)}`,
    );
  }

  getByEmail(email: string): Observable<User> {
    return this.http.get<User>(
      `${this.base}${API_CONFIG.users.getByEmail(email)}`,
    );
  }

  updateStatus(
    userId: number,
    adminId: number,
    request: UserStatusRequest,
  ): Observable<UserResponse> {
    const params = new HttpParams().set('adminId', adminId.toString());
    return this.http.put<UserResponse>(
      `${this.base}${API_CONFIG.users.updateStatus(userId)}`,
      request,
      { params },
    );
  }

  updateProfile(
    userId: number,
    request: UserProfileUpdateRequest,
  ): Observable<UserProfileResponse> {
    return this.http.put<UserProfileResponse>(
      `${this.base}${API_CONFIG.users.updateProfile(userId)}`,
      request,
    );
  }

  uploadDocument(request: DocumentUploadRequest): Observable<DocumentResponse> {
    return this.http.post<DocumentResponse>(
      `${this.base}${API_CONFIG.users.documents}`,
      request,
    );
  }

  searchDoctors(specialty: string): Observable<DoctorSearchDTO[]> {
    const params = new HttpParams().set('specialty', specialty);
    return this.http.get<DoctorSearchDTO[]>(
      `${this.base}${API_CONFIG.users.searchDoctors}`,
      { params },
    );
  }
}
