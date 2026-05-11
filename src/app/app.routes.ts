import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // 1. Default Redirect
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // 2. Public Routes
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
  },

  // 3. Protected App Shell (Wraps children with Header/Sidebar Layout)
  {
    path: '',
    loadComponent: () => import('./shared/layout/layout.component').then((m) => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', redirectTo: 'admin', pathMatch: 'full' },

      // --- HOSPITAL ADMINISTRATOR ROUTES ---
      {
        path: 'admin',
        loadComponent: () =>
          import('./features/admin/reports/reports.component').then((m) => m.ReportsComponent),
        canActivate: [roleGuard],
        data: { roles: ['HOSPITAL_ADMINISTRATOR'] }
      },
      {
        path: 'admin/directory',
        loadComponent: () =>
          import('./features/admin/user-directory/user-directory.component').then(
            (m) => m.UserDirectoryComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['HOSPITAL_ADMINISTRATOR'] }
      },
      {
        path: 'admin/hospitals',
        loadComponent: () =>
          import('./features/admin/hospital-management/hospital-management.component').then(
            (m) => m.HospitalManagementComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['HOSPITAL_ADMINISTRATOR'] }
      },
      {
        path: 'admin/resources',
        loadComponent: () =>
          import('./features/admin/resource-management/resource-management.component').then(
            (m) => m.ResourceManagementComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['HOSPITAL_ADMINISTRATOR'] }
      },
      {
        path: 'admin/documents',
        loadComponent: () =>
          import('./features/admin/document-approvals/document-approvals.component').then(
            (m) => m.DocumentApprovalsComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['HOSPITAL_ADMINISTRATOR'] }
      },
      {
        path: 'admin/reports',
        redirectTo: 'admin',
        pathMatch: 'full',
      },

      // --- PATIENT ROUTES ---
      {
        path: 'patient/profile',
        loadComponent: () =>
          import('./features/patient-portal/profile/profile.component').then(
            (m) => m.ProfileComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['PATIENT'] }
      },
      {
        path: 'patient/book',
        loadComponent: () =>
          import('./features/patient-portal/book-appointment/book-appointment.component').then(
            (m) => m.BookAppointmentComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['PATIENT'] }
      },
      {
        path: 'patient/vault',
        loadComponent: () =>
          import('./features/patient-portal/document-vault/document-vault.component').then(
            (m) => m.DocumentVaultComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['PATIENT'] }
      },

      // --- DOCTOR & CLINICAL ROUTES ---
      {
        path: 'clinical/schedule',
        loadComponent: () =>
          import('./features/clinical/schedule/schedule.component').then(
            (m) => m.ScheduleComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['DOCTOR'] }
      },
      {
        path: 'clinical/queue',
        loadComponent: () =>
          import('./features/clinical/patient-queue/patient-queue.component').then(
            (m) => m.PatientQueueComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['DOCTOR', 'HOSPITAL_ADMINISTRATOR'] }
      },
      {
        path: 'clinical/entry',
        loadComponent: () =>
          import('./features/clinical/clinical-entry/clinical-entry.component').then(
            (m) => m.ClinicalEntryComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['DOCTOR'] }
      },

      // --- PROGRAM MANAGER ROUTES ---
      {
        path: 'program/dashboard',
        loadComponent: () =>
          import('./features/admin/reports/reports.component').then((m) => m.ReportsComponent),
        canActivate: [roleGuard],
        data: { roles: ['PROGRAM_MANAGER'] }
      },

      // --- COMPLIANCE & AUDITOR ROUTES ---
      {
        path: 'compliance/log',
        loadComponent: () =>
          import('./features/compliance/compliance-log/compliance-log.component').then(
            (m) => m.ComplianceLogComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['COMPLIANCE_OFFICER'] }
      },
      {
        path: 'compliance/manage',
        loadComponent: () =>
          import('./features/compliance/compliance-management/compliance-management.component').then(
            (m) => m.ComplianceManagementComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['COMPLIANCE_OFFICER'] }
      },
      {
        path: 'compliance/audit-logs',
        loadComponent: () =>
          import('./features/compliance/audit-logs/audit-logs.component').then(
            (m) => m.AuditLogsComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['COMPLIANCE_OFFICER', 'GOVERNMENT_AUDITOR'] }
      },
      {
        path: 'audit/create',
        loadComponent: () =>
          import('./features/audit/audit-creation/audit-creation.component').then(
            (m) => m.AuditCreationComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['GOVERNMENT_AUDITOR'] }
      },
      {
        path: 'audit/manage',
        loadComponent: () =>
          import('./features/audit/audit-management/audit-management.component').then(
            (m) => m.AuditManagementComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['GOVERNMENT_AUDITOR'] }
      },

      // --- GENERAL/SHARED ROUTES ---
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.component').then(
            (m) => m.NotificationsComponent,
          ),
        canActivate: [roleGuard],
        data: { roles: ['PATIENT', 'DOCTOR', 'HOSPITAL_ADMINISTRATOR', 'COMPLIANCE_OFFICER', 'GOVERNMENT_AUDITOR', 'PROGRAM_MANAGER'] }
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
        canActivate: [roleGuard],
        data: { roles: ['PATIENT', 'DOCTOR', 'HOSPITAL_ADMINISTRATOR', 'COMPLIANCE_OFFICER', 'GOVERNMENT_AUDITOR', 'PROGRAM_MANAGER'] }
      },
    ],
  },

  // 4. Fallback: Catch unknown URLs
  { path: '**', redirectTo: 'login' },
];