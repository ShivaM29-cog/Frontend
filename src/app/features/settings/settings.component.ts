import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { normalizeError } from '../../core/helpers/error.helper';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent implements OnInit {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  showProfileSuccess = signal(false);
  loading = signal(false);
  error = signal('');

  profileForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
    address: ['', Validators.required],
  });

  ngOnInit(): void {
    this.loadProfileData();
  }

  loadProfileData(): void {
    const currentUser = this.authService.currentUser();
    if (!currentUser) return;

    this.profileForm.patchValue({
      name: currentUser.name ?? '',
      email: currentUser.email ?? '',
      phone: currentUser.phone ?? '',
      address: '',
    });

    this.userService.getById(currentUser.userID).subscribe({
      next: (user) =>
        this.profileForm.patchValue({
          name: user.name ?? '',
          email: user.email ?? '',
          phone: user.phone ?? '',
          address: user.address ?? '',
        }),
      error: (err) => this.error.set(normalizeError(err).message),
    });
  }

  getCurrentInitials(): string {
    const name = this.profileForm.get('name')?.value as string;
    return name
      ? name
          .split(' ')
          .map((part) => part[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : 'U';
  }

  saveProfile(): void {
    const currentUser = this.authService.currentUser();
    if (!currentUser) return;
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const formValue = this.profileForm.value;
    this.loading.set(true);
    this.error.set('');
    this.userService
      .updateProfile(currentUser.userID, {
        name: formValue.name,
        email: formValue.email,
        contactInfo: formValue.phone,
        address: formValue.address,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.showProfileSuccess.set(true);
          setTimeout(() => this.showProfileSuccess.set(false), 3000);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(normalizeError(err).message);
        },
      });
  }
}
