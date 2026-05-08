import { Injectable, signal } from '@angular/core';

export type UserRole =
  | 'HOSPITAL_ADMINISTRATOR'
  | 'DOCTOR'
  | 'PATIENT'
  | 'PROGRAM_MANAGER'
  | 'COMPLIANCE_OFFICER'
  | 'GOVERNMENT_AUDITOR';

const ROLE_ALIASES: Record<string, UserRole> = {
  ADMIN: 'HOSPITAL_ADMINISTRATOR',
  HOSPITAL_ADMIN: 'HOSPITAL_ADMINISTRATOR',
  HOSPITAL_ADMINISTRATOR: 'HOSPITAL_ADMINISTRATOR',
  HOSPITAL_ADMINISTRATION: 'HOSPITAL_ADMINISTRATOR',
  HOSPITAL_ADMINISTRATOR_ROLE: 'HOSPITAL_ADMINISTRATOR',
  COMP_OFFICER: 'COMPLIANCE_OFFICER',
  AUDITOR: 'GOVERNMENT_AUDITOR',
};

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  private roleSignal = signal<UserRole>('HOSPITAL_ADMINISTRATOR');

  currentRole = this.roleSignal.asReadonly();

  setRole(role: string) {
    const roleKey = role
      .trim()
      .replace(/^ROLE_/i, '')
      .replace(/[\s-]+/g, '_')
      .toUpperCase();
    const normalized = ROLE_ALIASES[roleKey] ?? (roleKey as UserRole);
    this.roleSignal.set(normalized);
  }
}
