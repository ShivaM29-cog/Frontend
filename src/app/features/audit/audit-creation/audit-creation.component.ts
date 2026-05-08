import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AuditService } from '../../../core/services/audit.service';
import { AuthService } from '../../../core/services/auth.service';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-audit-creation',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './audit-creation.component.html',
  styleUrls: ['./audit-creation.component.scss']
})
export class AuditCreationComponent {
  private fb = inject(FormBuilder);
  private auditService = inject(AuditService);
  private authService = inject(AuthService);
  
  auditForm: FormGroup;
  showSuccess = signal(false);
  loading = signal(false);
  error = signal('');

  scopes = ['Hospital', 'Appointment', 'Treatment'];

  constructor() {
    this.auditForm = this.fb.group({
      scope: ['', Validators.required],
      findings: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  onSubmit() {
    if (this.auditForm.valid) {
      const user = this.authService.currentUser();
      if (!user) return;

      this.loading.set(true);
      this.error.set('');

      this.auditService.create({
        officerId: user.userID,
        scope: this.auditForm.value.scope,
        findings: this.auditForm.value.findings,
        status: 'Scheduled'
      }).subscribe({
        next: () => {
          this.loading.set(false);
          this.showSuccess.set(true);
          this.auditForm.reset();
          setTimeout(() => this.showSuccess.set(false), 3000);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(normalizeError(err).message);
        }
      });
    } else {
      this.auditForm.markAllAsTouched();
    }
  }
}