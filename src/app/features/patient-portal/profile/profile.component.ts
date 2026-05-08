import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { forkJoin, of, switchMap } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AppointmentService } from '../../../core/services/appointment.service';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { TreatmentService } from '../../../core/services/treatment.service';
import {
  AppointmentDTO,
  DocumentResponse,
  MedicalHistoryDTO,
  PatientResponse,
} from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  patientService = inject(PatientService);
  private appointmentService = inject(AppointmentService);
  private treatmentService = inject(TreatmentService);

  loading = signal(true);
  error = signal('');
  patient = signal<PatientResponse | null>(null);
  appointments = signal<AppointmentDTO[]>([]);
  history = signal<MedicalHistoryDTO | null>(null);
  documents = signal<DocumentResponse[]>([]);

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    const user = this.authService.currentUser();
    if (!user) {
      this.error.set('Sign in again to view your profile.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.patientService
      .getByUserId(user.userID)
      .pipe(
        switchMap((patient) => {
          this.patient.set(patient);
          const patientId = this.patientService.getPatientId(patient);
          return forkJoin({
            appointments: this.appointmentService
              .getByPatient(patientId)
              .pipe(catchError(() => of([] as AppointmentDTO[]))),
            history: this.treatmentService
              .getHistory(patientId)
              .pipe(catchError(() => of(null))),
            documents: this.patientService
              .getDocuments(patientId)
              .pipe(catchError(() => of([] as DocumentResponse[]))),
          });
        }),
      )
      .subscribe({
        next: ({ appointments, history, documents }) => {
          this.appointments.set(appointments);
          this.history.set(history);
          this.documents.set(documents);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(normalizeError(err).message);
          this.loading.set(false);
        },
      });
  }

  upcomingAppointments(): AppointmentDTO[] {
    return this.appointments().filter((appt) => appt.status !== 'CANCELLED');
  }
}
