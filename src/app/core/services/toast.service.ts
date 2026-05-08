import { Injectable, signal } from '@angular/core';

export type ToastVariant = 'danger' | 'success' | 'info' | 'warning';

export interface ToastMessage {
  id: number;
  message: string;
  title: string;
  variant: ToastVariant;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly nextId = signal(1);
  readonly toasts = signal<ToastMessage[]>([]);

  show(message: string, title = 'Notification', variant: ToastVariant = 'info'): void {
    const id = this.nextId();
    this.nextId.set(id + 1);
    this.toasts.update((toasts) => [...toasts, { id, message, title, variant }]);

    window.setTimeout(() => this.dismiss(id), 5000);
  }

  showError(message: string, title = 'Something went wrong'): void {
    this.show(message, title, 'danger');
  }

  dismiss(id: number): void {
    this.toasts.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }
}
