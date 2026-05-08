import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  private authService = inject(AuthService);
  loginForm: FormGroup;
  submitted = false;
  loading = false;
  backendError = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  // HELPER METHOD: Makes checking for specific errors very easy in the HTML
  hasError(controlName: string, errorName: string): boolean {
    const control = this.loginForm.get(controlName);
    return !!(control && control.errors && control.errors[errorName] && this.submitted);
  }

  handleLogin() {
    this.submitted = true;
    this.backendError = '';

    // Stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    const { email, password } = this.loginForm.value;

    this.authService.login({ email, password }).subscribe({
      next: (user) => {
        this.loading = false;
        // Route based on role
        const role = user.role?.toUpperCase();
        switch (role) {
          case 'PATIENT':
            this.router.navigate(['/patient/profile']);
            break;
          case 'DOCTOR':
            this.router.navigate(['/clinical/schedule']);
            break;
          case 'COMPLIANCE_OFFICER':
            this.router.navigate(['/compliance/manage']);
            break;
          case 'GOVERNMENT_AUDITOR':
            this.router.navigate(['/audit/manage']);
            break;
          case 'PROGRAM_MANAGER':
            this.router.navigate(['/program/dashboard']);
            break;
          default:
            this.router.navigate(['/admin']);
            break;
        }
      },
      error: (err) => {
        this.loading = false;
        const apiErr = normalizeError(err);
        this.backendError = apiErr.message || 'Invalid email or password. Please try again.';
      },
    });
  }
}
