import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { UserResponse } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-user-directory',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, FormsModule],
  templateUrl: './user-directory.component.html',
  styleUrls: ['./user-directory.component.scss'],
})
export class UserDirectoryComponent implements OnInit {
  private userService = inject(UserService);
  private authService = inject(AuthService);

  users = signal<UserResponse[]>([]);
  loading = signal(true);
  error = signal('');
  updatingUserId = signal<number | null>(null);
  statusFilter = '';
  searchTerm = '';
  readonly userStatuses = ['APPROVED', 'PENDING', 'REJECTED'];

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.error.set('');
    const status = this.statusFilter || undefined;
    this.userService.getAll(status).subscribe({
      next: (data) => {
        this.users.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.loading.set(false);
      },
    });
  }

  filteredUsers(): UserResponse[] {
    const term = this.searchTerm.toLowerCase();
    if (!term) return this.users();
    return this.users().filter(
      (u) =>
        u.name?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.role?.toLowerCase().includes(term) ||
        u.status?.toLowerCase().includes(term),
    );
  }

  updateStatus(userId: number, newStatus: string): void {
    const currentUser = this.authService.currentUser();
    if (!currentUser) return;
    const user = this.users().find((item) => item.userID === userId);
    if (user?.status === newStatus) return;
    this.updatingUserId.set(userId);
    this.error.set('');
    this.userService.updateStatus(userId, currentUser.userID, { status: newStatus }).subscribe({
      next: () => {
        this.updatingUserId.set(null);
        this.loadUsers();
      },
      error: (err) => {
        this.updatingUserId.set(null);
        this.error.set(normalizeError(err).message);
      },
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (this.normalizeStatus(status)) {
      case 'APPROVED':
        return 'bg-success-subtle text-success';
      case 'PENDING':
        return 'bg-warning-subtle text-warning';
      case 'REJECTED':
        return 'bg-danger-subtle text-danger';
      default:
        return 'bg-secondary-subtle text-secondary';
    }
  }

  normalizeStatus(status: string): string {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
        return 'APPROVED';
      case 'INACTIVE':
      case 'SUSPENDED':
        return 'REJECTED';
      default:
        return status?.toUpperCase() ?? '';
    }
  }

  displayStatus(status: string): string {
    return this.normalizeStatus(status);
  }
}
