import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AppointmentService } from '../../../core/services/appointment.service';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { DoctorSearchDTO, SlotResponseDTO } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './book-appointment.component.html',
  styleUrls: ['./book-appointment.component.scss']
})
export class BookAppointmentComponent implements OnInit {
  private appointmentService = inject(AppointmentService);
  private authService = inject(AuthService);
  private patientService = inject(PatientService);

  // Step tracking
  step = signal<'search' | 'slots' | 'confirm' | 'done'>('search');

  // Doctor search
  specialty = '';
  doctors = signal<DoctorSearchDTO[]>([]);
  allDoctors = signal<DoctorSearchDTO[]>([]);
  selectedDoctor = signal<DoctorSearchDTO | null>(null);
  searchLoading = signal(false);
  doctorsLoading = signal(false);

  // Slot selection
  selectedDate = '';
  slots = signal<SlotResponseDTO[]>([]);
  selectedSlot = signal<SlotResponseDTO | null>(null);
  slotsLoading = signal(false);

  // Booking
  bookingLoading = signal(false);
  error = signal('');
  successMessage = signal('');

  ngOnInit(): void {
    this.loadAllDoctors();
  }

  loadAllDoctors(): void {
    this.doctorsLoading.set(true);
    this.error.set('');
    this.appointmentService.getAllDoctors().subscribe({
      next: (data) => {
        this.allDoctors.set(data);
        this.doctorsLoading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.doctorsLoading.set(false);
      }
    });
  }

  searchDoctors(): void {
    if (!this.specialty.trim()) return;
    this.searchLoading.set(true);
    this.error.set('');
    this.appointmentService.searchDoctors(this.specialty).subscribe({
      next: (data) => {
        this.doctors.set(data);
        this.searchLoading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.searchLoading.set(false);
      }
    });
  }

  selectDoctor(doc: DoctorSearchDTO): void {
    this.selectedDoctor.set(doc);
    this.step.set('slots');
    this.slots.set([]);
    this.selectedSlot.set(null);
  }

  loadSlots(): void {
    const doc = this.selectedDoctor();
    if (!doc || !this.selectedDate) return;
    this.slotsLoading.set(true);
    this.error.set('');
    this.appointmentService.getSlots(doc.id, this.selectedDate).subscribe({
      next: (data) => {
        this.slots.set(data);
        this.slotsLoading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.slotsLoading.set(false);
      }
    });
  }

  selectSlot(slot: SlotResponseDTO): void {
    this.selectedSlot.set(slot);
    this.step.set('confirm');
  }

  confirmBooking(): void {
    const doc = this.selectedDoctor();
    const slot = this.selectedSlot();
    const user = this.authService.currentUser();
    if (!doc || !slot || !user) return;

    this.bookingLoading.set(true);
    this.error.set('');
    this.patientService.getByUserId(user.userID).subscribe({
      next: (patient) => {
        this.appointmentService.book({
          patientid: patient.patientID,
          scheduleid: slot.scheduleid,
          requestedTime: this.getSlotStartTime(slot)
        }).subscribe({
          next: () => {
            this.bookingLoading.set(false);
            this.successMessage.set('Appointment booked successfully!');
            this.step.set('done');
          },
          error: (err) => {
            this.bookingLoading.set(false);
            this.error.set(normalizeError(err).message);
          }
        });
      },
      error: (err) => {
        this.bookingLoading.set(false);
        this.error.set(normalizeError(err).message);
      }
    });
  }

  reset(): void {
    this.step.set('search');
    this.specialty = '';
    this.doctors.set([]);
    this.selectedDoctor.set(null);
    this.selectedDate = '';
    this.slots.set([]);
    this.selectedSlot.set(null);
    this.error.set('');
    this.successMessage.set('');
    this.loadAllDoctors();
  }

  private getSlotStartTime(slot: SlotResponseDTO): string {
    const start = slot.timeRange.split('-')[0]?.trim() || '00:00';
    return start.length === 4 ? `0${start}` : start;
  }
}
