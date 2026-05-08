import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ComplianceService } from '../../../core/services/compliance.service';
import { AuthService } from '../../../core/services/auth.service';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-compliance-log',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './compliance-log.component.html',
  styleUrls: ['./compliance-log.component.scss']
})
export class ComplianceLogComponent {
  private fb = inject(FormBuilder);
  private complianceService = inject(ComplianceService);
  private authService = inject(AuthService);
  
  complianceForm: FormGroup;
  showSuccess = signal(false);
  loading = signal(false);
  error = signal('');

  complianceTypes = ['Appointment', 'Treatment', 'Hospital'];
  statuses = ['Pending', 'Pass', 'Fail'];

  constructor() {
    this.complianceForm = this.fb.group({
      entityId: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      type: ['', Validators.required],
      date: ['', [Validators.required]],
      result: ['Pending', Validators.required],
      notes: ['', Validators.required] 
    });
  }

  onSubmit() {
    if (this.complianceForm.valid) {
      const user = this.authService.currentUser();
      if (!user) return;

      this.loading.set(true);
      this.error.set('');
      const v = this.complianceForm.value;

      this.complianceService.create({
        entityId: v.entityId,
        type: v.type,
        result: v.result,
        notes: v.notes,
        date: v.date
      }, user.userID).subscribe({
        next: () => {
          this.loading.set(false);
          this.showSuccess.set(true);
          this.complianceForm.reset({ result: 'Pending' });
          setTimeout(() => this.showSuccess.set(false), 3000);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(normalizeError(err).message);
        }
      });
    } else {
      this.complianceForm.markAllAsTouched();
    }
  }
}