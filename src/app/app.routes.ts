import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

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

      {
        path: 'admin',
        loadComponent: () =>
          import('./features/admin/reports/reports.component').then((m) => m.ReportsComponent),
      },

      // Admin — User Directory
      {
        path: 'admin/directory',
        loadComponent: () =>
          import('./features/admin/user-directory/user-directory.component').then(
            (m) => m.UserDirectoryComponent,
          ),
      },

      // Admin — Hospital Management
      {
        path: 'admin/hospitals',
        loadComponent: () =>
          import('./features/admin/hospital-management/hospital-management.component').then(
            (m) => m.HospitalManagementComponent,
          ),
      },

      // Admin — Resource Management
      {
        path: 'admin/resources',
        loadComponent: () =>
          import('./features/admin/resource-management/resource-management.component').then(
            (m) => m.ResourceManagementComponent,
          ),
      },

      // Admin — Reports & Analytics
      {
        path: 'admin/documents',
        loadComponent: () =>
          import('./features/admin/document-approvals/document-approvals.component').then(
            (m) => m.DocumentApprovalsComponent,
          ),
      },

      {
        path: 'admin/reports',
        redirectTo: 'admin',
        pathMatch: 'full',
      },

      // Patient — Profile
      {
        path: 'patient/profile',
        loadComponent: () =>
          import('./features/patient-portal/profile/profile.component').then(
            (m) => m.ProfileComponent,
          ),
      },

      // Patient — Book Appointment
      {
        path: 'patient/book',
        loadComponent: () =>
          import('./features/patient-portal/book-appointment/book-appointment.component').then(
            (m) => m.BookAppointmentComponent,
          ),
      },

      // Patient — Document Vault
      {
        path: 'patient/vault',
        loadComponent: () =>
          import('./features/patient-portal/document-vault/document-vault.component').then(
            (m) => m.DocumentVaultComponent,
          ),
      },

      // Doctor — Schedule
      {
        path: 'clinical/schedule',
        loadComponent: () =>
          import('./features/clinical/schedule/schedule.component').then(
            (m) => m.ScheduleComponent,
          ),
      },

      // Doctor — Patient Queue (Appointments)
      {
        path: 'clinical/queue',
        loadComponent: () =>
          import('./features/clinical/patient-queue/patient-queue.component').then(
            (m) => m.PatientQueueComponent,
          ),
      },

      // Doctor — Clinical Entry (Treatment)
      {
        path: 'clinical/entry',
        loadComponent: () =>
          import('./features/clinical/clinical-entry/clinical-entry.component').then(
            (m) => m.ClinicalEntryComponent,
          ),
      },

      // Program Manager — Dashboard
      {
        path: 'program/dashboard',
        loadComponent: () =>
          import('./features/admin/reports/reports.component').then((m) => m.ReportsComponent),
      },

      // Compliance
      {
        path: 'compliance/log',
        loadComponent: () =>
          import('./features/compliance/compliance-log/compliance-log.component').then(
            (m) => m.ComplianceLogComponent,
          ),
      },
      {
        path: 'compliance/manage',
        loadComponent: () =>
          import('./features/compliance/compliance-management/compliance-management.component').then(
            (m) => m.ComplianceManagementComponent,
          ),
      },
      {
        path: 'compliance/audit-logs',
        loadComponent: () =>
          import('./features/compliance/audit-logs/audit-logs.component').then(
            (m) => m.AuditLogsComponent,
          ),
      },

      // Government auditor
      {
        path: 'audit/create',
        loadComponent: () =>
          import('./features/audit/audit-creation/audit-creation.component').then(
            (m) => m.AuditCreationComponent,
          ),
      },
      {
        path: 'audit/manage',
        loadComponent: () =>
          import('./features/audit/audit-management/audit-management.component').then(
            (m) => m.AuditManagementComponent,
          ),
      },

      // General
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.component').then(
            (m) => m.NotificationsComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
      },
    ],
  },

  // 4. Fallback: Catch unknown URLs
  { path: '**', redirectTo: 'login' },
];
