import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { TreatmentService } from '../../../core/services/treatment.service';
import { AuthService } from '../../../core/services/auth.service';
import { TreatmentResponse, MedicalHistoryDTO } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-clinical-entry',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LucideAngularModule],
  templateUrl: './clinical-entry.component.html',
  styleUrls: ['./clinical-entry.component.scss']
})
export class ClinicalEntryComponent {
  private treatmentService = inject(TreatmentService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  treatmentForm: FormGroup;
  loading = signal(false);
  error = signal('');
  success = signal('');

  // Patient lookup
  patientIdInput = '';
  patientHistory = signal<MedicalHistoryDTO | null>(null);
  historyLoading = signal(false);

  constructor() {
    this.treatmentForm = this.fb.group({
      patientId: ['', [Validators.required]],
      diagnosis: ['', [Validators.required]],
      prescription: ['', [Validators.required]],
      status: ['Active', [Validators.required]]
    });
  }

  lookupPatientHistory(): void {
    const id = Number(this.patientIdInput);
    if (!id) return;
    this.historyLoading.set(true);
    this.treatmentService.getHistory(id).subscribe({
      next: (data) => {
        this.patientHistory.set(data);
        this.historyLoading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.historyLoading.set(false);
      }
    });
  }

  submitTreatment(): void {
    if (this.treatmentForm.invalid) return;
    const user = this.authService.currentUser();
    if (!user) return;

    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    const v = this.treatmentForm.value;
    this.treatmentService.create({
      patientId: Number(v.patientId),
      doctorId: user.userID,
      diagnosis: v.diagnosis,
      prescription: v.prescription,
      status: v.status
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set('Treatment record created successfully.');
        this.treatmentForm.reset({ status: 'Active' });
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(normalizeError(err).message);
      }
    });
  }
}
