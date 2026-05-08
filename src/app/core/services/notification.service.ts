import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { NotificationDTO } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private base = API_CONFIG.baseUrl;

  constructor(private http: HttpClient) {}

  getByUser(userId: number): Observable<NotificationDTO[]> {
    return this.http.get<NotificationDTO[]>(
      `${this.base}${API_CONFIG.notifications.byUser(userId)}`,
    );
  }

  getUnreadByUser(userId: number): Observable<NotificationDTO[]> {
    return this.http.get<NotificationDTO[]>(
      `${this.base}${API_CONFIG.notifications.unreadByUser(userId)}`,
    );
  }

  markAsRead(id: number): Observable<string> {
    return this.http.put(`${this.base}${API_CONFIG.notifications.markRead(id)}`, null, {
      responseType: 'text',
    });
  }
}
