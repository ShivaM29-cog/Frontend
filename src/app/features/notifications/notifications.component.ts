import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { normalizeError } from '../../core/helpers/error.helper';
import { NotificationDTO } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  read: boolean;
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss'],
})
export class NotificationsComponent implements OnInit {
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  activeFilter = signal<'all' | 'unread'>('all');
  loading = signal(true);
  error = signal('');
  private notificationsSignal = signal<AppNotification[]>([]);

  filteredNotifications = computed(() => {
    const alerts = this.notificationsSignal();
    if (this.activeFilter() === 'unread') {
      return alerts.filter((n) => !n.read);
    }
    return alerts;
  });

  unreadCount = computed(() => this.notificationsSignal().filter((n) => !n.read).length);

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    const currentUser = this.authService.currentUser();
    if (!currentUser) {
      this.notificationsSignal.set([]);
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.notificationService.getByUser(currentUser.userID).subscribe({
      next: (notifications) => {
        this.notificationsSignal.set(notifications.map((item) => this.toAppNotification(item)));
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.loading.set(false);
      },
    });
  }

  setFilter(filter: 'all' | 'unread') {
    this.activeFilter.set(filter);
  }

  markAsRead(id: string) {
    this.notificationService.markAsRead(Number(id)).subscribe({
      next: () => {
        this.notificationsSignal.update((alerts) =>
          alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
        );
      },
      error: (err) => this.error.set(normalizeError(err).message),
    });
  }

  markAllAsRead() {
    this.notificationsSignal()
      .filter((alert) => !alert.read)
      .forEach((alert) => this.markAsRead(alert.id));
  }

  deleteNotification(id: string) {
    this.notificationsSignal.update((alerts) => alerts.filter((a) => a.id !== id));
  }

  getIconName(type: string): string {
    switch (type) {
      case 'warning':
        return 'alert-triangle';
      case 'success':
        return 'check-circle-2';
      case 'alert':
        return 'shield-alert';
      default:
        return 'info';
    }
  }

  getIconColor(type: string): string {
    switch (type) {
      case 'warning':
        return 'text-warning';
      case 'success':
        return 'text-success';
      case 'alert':
        return 'text-danger';
      default:
        return 'text-primary';
    }
  }

  trackById(index: number, alert: AppNotification): string {
    return alert.id;
  }

  private toAppNotification(notification: NotificationDTO): AppNotification {
    return {
      id: String(notification.notificationId),
      title: this.getTitle(notification.category),
      message: notification.message,
      time: new Date(notification.createdDate).toLocaleString(),
      type: this.getType(notification.category),
      read: notification.status?.toUpperCase() === 'READ',
    };
  }

  private getTitle(category: string): string {
    return category
      ? category
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/\b\w/g, (char) => char.toUpperCase())
      : 'Notification';
  }

  private getType(category: string): AppNotification['type'] {
    const normalized = category?.toUpperCase() ?? '';
    if (normalized.includes('FAILED') || normalized.includes('ALERT')) return 'alert';
    if (normalized.includes('DEADLINE')) return 'warning';
    if (normalized.includes('SUCCESS')) return 'success';
    return 'info';
  }
}
