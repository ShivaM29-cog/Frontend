import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { AppointmentService } from '../../../core/services/appointment.service';
import { AppointmentDTO } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { RoleService } from '../../../core/services/role.service';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-patient-queue',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './patient-queue.component.html',
  styleUrls: ['./patient-queue.component.scss']
})
export class PatientQueueComponent implements OnInit {
  private appointmentService = inject(AppointmentService);
  private authService = inject(AuthService);
  roleService = inject(RoleService);

  appointments = signal<AppointmentDTO[]>([]);
  loading = signal(true);
  error = signal('');
  actionLoading = signal<number | null>(null);

  ngOnInit(): void {
    this.loadAppointments();
  }

  loadAppointments(): void {
    this.loading.set(true);
    this.error.set('');
    const currentUser = this.authService.currentUser();
    const appointments$ =
      this.roleService.currentRole() === 'DOCTOR' && currentUser
        ? this.appointmentService.getByDoctor(currentUser.userID)
        : this.appointmentService.getAll();

    appointments$.subscribe({
      next: (data) => {
        this.appointments.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.loading.set(false);
      }
    });
  }

  checkin(id: number): void {
    this.actionLoading.set(id);
    this.appointmentService.checkin(id).subscribe({
      next: () => { this.actionLoading.set(null); this.loadAppointments(); },
      error: (err) => { this.actionLoading.set(null); this.error.set(normalizeError(err).message); }
    });
  }

  confirm(id: number): void {
    this.actionLoading.set(id);
    this.appointmentService.confirm(id).subscribe({
      next: () => { this.actionLoading.set(null); this.loadAppointments(); },
      error: (err) => { this.actionLoading.set(null); this.error.set(normalizeError(err).message); }
    });
  }

  cancelAdmin(id: number): void {
    this.actionLoading.set(id);
    this.appointmentService.adminCancel(id).subscribe({
      next: () => { this.actionLoading.set(null); this.loadAppointments(); },
      error: (err) => { this.actionLoading.set(null); this.error.set(normalizeError(err).message); }
    });
  }

  cancel(id: number): void {
    this.actionLoading.set(id);
    this.appointmentService.cancel(id).subscribe({
      next: () => { this.actionLoading.set(null); this.loadAppointments(); },
      error: (err) => { this.actionLoading.set(null); this.error.set(normalizeError(err).message); }
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED': return 'bg-success-subtle text-success';
      case 'PENDING': return 'bg-warning-subtle text-warning';
      case 'CANCELLED': return 'bg-danger-subtle text-danger';
      case 'CHECKED_IN': return 'bg-info-subtle text-info';
      case 'COMPLETED': return 'bg-primary-subtle text-primary';
      default: return 'bg-secondary-subtle text-secondary';
    }
  }
}
