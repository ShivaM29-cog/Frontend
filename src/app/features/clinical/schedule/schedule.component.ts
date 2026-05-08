import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AppointmentService } from '../../../core/services/appointment.service';
import { AuthService } from '../../../core/services/auth.service';
import { normalizeError } from '../../../core/helpers/error.helper';
import { ScheduleResponseDTO } from '../../../core/models/api.models';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.scss'],
})
export class ScheduleComponent implements OnInit {
  private fb = inject(FormBuilder);
  private appointmentService = inject(AppointmentService);
  private authService = inject(AuthService);

  readonly hours = Array.from({ length: 12 }, (_, index) => index + 7);
  readonly selectedHours = signal<number[]>([]);
  readonly loading = signal(false);
  readonly scheduleLoading = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly schedules = signal<ScheduleResponseDTO[]>([]);

  readonly scheduleForm = this.fb.group({
    date: ['', [Validators.required]],
  });

  canSubmit(): boolean {
    return this.scheduleForm.valid && this.selectedHours().length > 0 && !this.loading();
  }

  ngOnInit(): void {
    this.loadSchedules();
  }

  loadSchedules(): void {
    const user = this.authService.currentUser();
    if (!user) return;

    this.scheduleLoading.set(true);
    this.appointmentService.getSchedulesByDoctor(user.userID).subscribe({
      next: (data) => {
        this.schedules.set(data);
        this.scheduleLoading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.scheduleLoading.set(false);
      },
    });
  }

  availableCount(): number {
    return this.schedules().filter((schedule) => schedule.status === 'AVAILABLE').length;
  }

  bookedCount(): number {
    return this.schedules().filter((schedule) => schedule.status === 'BOOKED').length;
  }

  toggleHour(hour: number): void {
    this.error.set('');
    this.success.set('');
    this.selectedHours.update((hours) =>
      hours.includes(hour)
        ? hours.filter((selected) => selected !== hour)
        : [...hours, hour].sort((a, b) => a - b),
    );
  }

  isSelected(hour: number): boolean {
    return this.selectedHours().includes(hour);
  }

  createSchedule(): void {
    if (!this.canSubmit()) {
      this.scheduleForm.markAllAsTouched();
      if (this.selectedHours().length === 0) {
        this.error.set('Select at least one hourly slot.');
      }
      return;
    }

    const user = this.authService.currentUser();
    if (!user) {
      this.error.set('Sign in again before creating a schedule.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.appointmentService
      .createAvailability({
        doctorid: user.userID,
        date: this.scheduleForm.value.date ?? '',
        slotPeriod: this.selectedHours(),
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.success.set('Schedule created successfully.');
          this.scheduleForm.reset();
          this.selectedHours.set([]);
          this.loadSchedules();
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(normalizeError(err).message);
        },
      });
  }
}
