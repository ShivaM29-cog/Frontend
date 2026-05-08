import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  AppointmentDTO,
  AvailabilityRequest,
  BookingRequest,
  DoctorSearchDTO,
  ScheduleResponseDTO,
  SlotResponseDTO,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  searchDoctors(specialty: string): Observable<DoctorSearchDTO[]> {
    const params = new HttpParams().set('specialty', specialty);
    return this.http.get<DoctorSearchDTO[]>(
      `${this.base}${API_CONFIG.appointments.doctors}`,
      { params },
    );
  }

  getAllDoctors(): Observable<DoctorSearchDTO[]> {
    return this.http.get<DoctorSearchDTO[]>(
      `${this.base}${API_CONFIG.appointments.allDoctors}`,
    );
  }

  getSlots(doctorId: number, date: string): Observable<SlotResponseDTO[]> {
    const params = new HttpParams().set('date', date);
    return this.http.get<SlotResponseDTO[]>(
      `${this.base}${API_CONFIG.appointments.slots(doctorId)}`,
      { params },
    );
  }

  book(request: BookingRequest): Observable<AppointmentDTO> {
    return this.http.post<AppointmentDTO>(
      `${this.base}${API_CONFIG.appointments.book}`,
      request,
    );
  }

  createAvailability(request: AvailabilityRequest): Observable<string> {
    return this.http.post(
      `${this.base}${API_CONFIG.appointments.availability}`,
      request,
      { responseType: 'text' },
    );
  }

  getAll(): Observable<AppointmentDTO[]> {
    return this.http.get<AppointmentDTO[]>(
      `${this.base}${API_CONFIG.appointments.all}`,
    );
  }

  getByDoctor(doctorId: number): Observable<AppointmentDTO[]> {
    return this.http.get<AppointmentDTO[]>(
      `${this.base}${API_CONFIG.appointments.byDoctor(doctorId)}`,
    );
  }

  getByPatient(patientId: number): Observable<AppointmentDTO[]> {
    return this.http.get<AppointmentDTO[]>(
      `${this.base}${API_CONFIG.appointments.byPatient(patientId)}`,
    );
  }

  getSchedulesByDoctor(doctorId: number): Observable<ScheduleResponseDTO[]> {
    return this.http.get<ScheduleResponseDTO[]>(
      `${this.base}${API_CONFIG.appointments.scheduleByDoctor(doctorId)}`,
    );
  }

  checkin(id: number): Observable<string> {
    return this.http.put(
      `${this.base}${API_CONFIG.appointments.checkin(id)}`,
      null,
      { responseType: 'text' },
    );
  }

  confirm(id: number): Observable<string> {
    return this.http.put(
      `${this.base}${API_CONFIG.appointments.confirm(id)}`,
      null,
      { responseType: 'text' },
    );
  }

  adminCancel(id: number): Observable<string> {
    return this.http.put(
      `${this.base}${API_CONFIG.appointments.adminCancel(id)}`,
      null,
      { responseType: 'text' },
    );
  }

  cancel(id: number): Observable<string> {
    return this.http.delete(
      `${this.base}${API_CONFIG.appointments.cancel(id)}`,
      { responseType: 'text' },
    );
  }
}
