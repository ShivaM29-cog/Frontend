import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  DocumentResponse,
  DocumentStatusRequest,
  DocumentUploadRequest,
  PatientResponse,
  UserProfileUpdateRequest,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getByUserId(userId: number): Observable<PatientResponse> {
    return this.http
      .get<PatientResponse>(`${this.base}${API_CONFIG.patients.getByUserId(userId)}`)
      .pipe(map((patient) => this.normalizePatient(patient)));
  }

  getById(patientId: number): Observable<PatientResponse> {
    return this.http
      .get<PatientResponse>(`${this.base}${API_CONFIG.patients.update(patientId)}`)
      .pipe(map((patient) => this.normalizePatient(patient)));
  }

  updateProfile(patientId: number, request: UserProfileUpdateRequest): Observable<PatientResponse> {
    return this.http.put<PatientResponse>(
      `${this.base}${API_CONFIG.patients.update(patientId)}`,
      request,
    );
  }

  uploadDocument(request: DocumentUploadRequest): Observable<DocumentResponse> {
    return this.http.post<DocumentResponse>(
      `${this.base}${API_CONFIG.patients.documents}`,
      request,
    );
  }

  getDocuments(patientId: number): Observable<DocumentResponse[]> {
    return this.http.get<DocumentResponse[]>(
      `${this.base}${API_CONFIG.patients.documentsByPatient(patientId)}`,
    );
  }

  getAllDocuments(): Observable<DocumentResponse[]> {
    return this.http.get<DocumentResponse[]>(`${this.base}${API_CONFIG.patients.allDocuments}`);
  }

  updateDocumentStatus(
    documentId: number,
    request: DocumentStatusRequest,
  ): Observable<DocumentResponse> {
    return this.http.put<DocumentResponse>(
      `${this.base}${API_CONFIG.patients.updateDocumentStatus(documentId)}`,
      request,
    );
  }

  getPatientId(patient: PatientResponse): number {
    return patient.patientID ?? patient.patientId ?? 0;
  }

  private normalizePatient(patient: PatientResponse): PatientResponse {
    const patientID = patient.patientID ?? patient.patientId ?? 0;
    const userID = patient.userID ?? patient.userId ?? 0;
    return { ...patient, patientID, userID };
  }
}
