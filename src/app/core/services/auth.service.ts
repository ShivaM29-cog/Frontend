import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, switchMap } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { LoginRequest, PatientRegisterRequest, PatientResponse, User } from '../models/api.models';
import { isTokenExpired } from '../helpers/jwt.helper';
import { RoleService } from './role.service';

const TOKEN_KEY = 'hcgov_token';
const USER_KEY = 'hcgov_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSignal = signal<User | null>(this.loadStoredUser());
  private tokenSignal = signal<string | null>(this.loadStoredToken());

  currentUser = this.currentUserSignal.asReadonly();
  token = this.tokenSignal.asReadonly();

  isAuthenticated = computed(() => {
    const t = this.tokenSignal();
    return !!t && !isTokenExpired(t);
  });

  constructor(
    private http: HttpClient,
    private router: Router,
    private roleService: RoleService,
  ) {
    // Hydrate role from stored user on startup
    const user = this.currentUserSignal();
    if (user?.role) {
      this.roleService.setRole(user.role);
    }
  }

  // ── Login ──

  login(request: LoginRequest): Observable<User> {
    return this.http
      .post(`${API_CONFIG.baseUrl}${API_CONFIG.auth.login}`, request, {
        responseType: 'text',
      })
      .pipe(
        tap((jwt) => this.storeToken(jwt)),
        switchMap(() => this.fetchUserByEmail(request.email)),
        tap((user) => {
          this.storeUser(user);
          this.currentUserSignal.set(user);
          this.roleService.setRole(user.role);
        }),
      );
  }

  // ── Register ──

  register(request: PatientRegisterRequest): Observable<PatientResponse> {
    return this.http.post<PatientResponse>(
      `${API_CONFIG.baseUrl}${API_CONFIG.auth.register}`,
      request,
    );
  }

  // ── Logout ──

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.tokenSignal.set(null);
    this.currentUserSignal.set(null);
    this.roleService.setRole('HOSPITAL_ADMINISTRATOR'); // reset to default
    this.router.navigate(['/login']);
  }

  // ── Fetch user details ──

  fetchUserByEmail(email: string): Observable<User> {
    return this.http.get<User>(`${API_CONFIG.baseUrl}${API_CONFIG.users.getByEmail(email)}`);
  }

  // ── Token helpers ──

  getToken(): string | null {
    return this.tokenSignal();
  }

  private storeToken(jwt: string): void {
    localStorage.setItem(TOKEN_KEY, jwt);
    this.tokenSignal.set(jwt);
  }

  private storeUser(user: User): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  private loadStoredToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    const t = localStorage.getItem(TOKEN_KEY);
    if (t && isTokenExpired(t)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return null;
    }
    return t;
  }

  private loadStoredUser(): User | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}
