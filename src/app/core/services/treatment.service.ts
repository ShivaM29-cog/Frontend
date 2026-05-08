import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  TreatmentRequest,
  TreatmentUpdateRequest,
  TreatmentResponse,
  MedicalHistoryDTO,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class TreatmentService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  create(request: TreatmentRequest): Observable<TreatmentResponse> {
    return this.http.post<TreatmentResponse>(
      `${this.base}${API_CONFIG.treatments.base}`,
      request,
    );
  }

  getByPatient(patientId: number): Observable<TreatmentResponse[]> {
    return this.http.get<TreatmentResponse[]>(
      `${this.base}${API_CONFIG.treatments.byPatient(patientId)}`,
    );
  }

  getHistory(patientId: number): Observable<MedicalHistoryDTO> {
    return this.http.get<MedicalHistoryDTO>(
      `${this.base}${API_CONFIG.treatments.history(patientId)}`,
    );
  }

  updatePatientRecord(
    id: number,
    request: TreatmentUpdateRequest,
  ): Observable<TreatmentResponse> {
    return this.http.put<TreatmentResponse>(
      `${this.base}${API_CONFIG.treatments.updatePatient(id)}`,
      request,
    );
  }
}
