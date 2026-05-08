import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { RoleService, UserRole } from '../../core/services/role.service';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  name: string;
  path: string;
  icon: string;
  roles: UserRole[];
  section: string;
}
interface NavSection {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  roleService = inject(RoleService);
  authService = inject(AuthService);

  navItems: NavItem[] = [
    // HOSPITAL ADMINISTRATOR
    {
      name: 'Dashboard',
      path: '/admin',
      icon: 'layout-dashboard',
      roles: ['HOSPITAL_ADMINISTRATOR'],
      section: 'Administration',
    },
    {
      name: 'User Directory',
      path: '/admin/directory',
      icon: 'users',
      roles: ['HOSPITAL_ADMINISTRATOR'],
      section: 'Administration',
    },
    {
      name: 'Hospital Management',
      path: '/admin/hospitals',
      icon: 'building',
      roles: ['HOSPITAL_ADMINISTRATOR'],
      section: 'Administration',
    },
    {
      name: 'Resource Tracker',
      path: '/admin/resources',
      icon: 'box',
      roles: ['HOSPITAL_ADMINISTRATOR'],
      section: 'Administration',
    },
    {
      name: 'Document Approvals',
      path: '/admin/documents',
      icon: 'file-check',
      roles: ['HOSPITAL_ADMINISTRATOR'],
      section: 'Administration',
    },
    {
      name: 'Appointments',
      path: '/clinical/queue',
      icon: 'calendar-check',
      roles: ['HOSPITAL_ADMINISTRATOR'],
      section: 'Administration',
    },

    // DOCTOR
    {
      name: 'My Schedule',
      path: '/clinical/schedule',
      icon: 'calendar',
      roles: ['DOCTOR'],
      section: 'Clinical',
    },
    {
      name: 'Patient Queue',
      path: '/clinical/queue',
      icon: 'list',
      roles: ['DOCTOR'],
      section: 'Clinical',
    },
    {
      name: 'Clinical Entry',
      path: '/clinical/entry',
      icon: 'clipboard',
      roles: ['DOCTOR'],
      section: 'Clinical',
    },

    // PATIENT
    {
      name: 'My Profile',
      path: '/patient/profile',
      icon: 'user',
      roles: ['PATIENT'],
      section: 'My Health',
    },
    {
      name: 'Book Appointment',
      path: '/patient/book',
      icon: 'calendar-plus',
      roles: ['PATIENT'],
      section: 'My Health',
    },
    {
      name: 'Document Vault',
      path: '/patient/vault',
      icon: 'folder',
      roles: ['PATIENT'],
      section: 'My Health',
    },

    // PROGRAM MANAGER
    {
      name: 'Dashboard',
      path: '/program/dashboard',
      icon: 'bar-chart-2',
      roles: ['PROGRAM_MANAGER'],
      section: 'Programs',
    },

    // COMPLIANCE OFFICER
    {
      name: 'Compliance Logging',
      path: '/compliance/log',
      icon: 'shield-plus',
      roles: ['COMPLIANCE_OFFICER'],
      section: 'Compliance',
    },
    {
      name: 'Manage Records',
      path: '/compliance/manage',
      icon: 'folder-check',
      roles: ['COMPLIANCE_OFFICER'],
      section: 'Compliance',
    },

    // GOVERNMENT AUDITOR (and Shared)
    {
      name: 'System Audit Logs',
      path: '/compliance/audit-logs',
      icon: 'history',
      roles: ['COMPLIANCE_OFFICER', 'GOVERNMENT_AUDITOR'],
      section: 'Compliance',
    },
    {
      name: 'Schedule Audit',
      path: '/audit/create',
      icon: 'clipboard-signature',
      roles: ['GOVERNMENT_AUDITOR'],
      section: 'Compliance',
    },
    {
      name: 'Manage Audits',
      path: '/audit/manage',
      icon: 'folder-search',
      roles: ['GOVERNMENT_AUDITOR'],
      section: 'Compliance',
    },

    // GENERAL
    {
      name: 'Notifications',
      path: '/notifications',
      icon: 'bell',
      roles: [
        'HOSPITAL_ADMINISTRATOR',
        'DOCTOR',
        'PATIENT',
        'PROGRAM_MANAGER',
        'COMPLIANCE_OFFICER',
        'GOVERNMENT_AUDITOR',
      ],
      section: 'General',
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: 'settings',
      roles: [
        'HOSPITAL_ADMINISTRATOR',
        'DOCTOR',
        'PATIENT',
        'PROGRAM_MANAGER',
        'COMPLIANCE_OFFICER',
        'GOVERNMENT_AUDITOR',
      ],
      section: 'General',
    },
  ];

  roleLabels: Record<UserRole, { name: string; title: string; initials: string }> = {
    HOSPITAL_ADMINISTRATOR: {
      name: 'Hospital Admin',
      title: 'Hospital Administrator',
      initials: 'HA',
    },
    DOCTOR: { name: 'Dr. Michael Chen', title: 'Cardiologist', initials: 'MC' },
    PATIENT: { name: 'John Doe', title: 'Patient', initials: 'JD' },
    PROGRAM_MANAGER: { name: 'Lisa Park', title: 'Program Manager', initials: 'LP' },
    COMPLIANCE_OFFICER: { name: 'Amanda Torres', title: 'Compliance Officer', initials: 'AT' },
    GOVERNMENT_AUDITOR: { name: 'Robert Fox', title: 'Government Auditor', initials: 'RF' },
  };

  user = computed(() => {
    const currentUser = this.authService.currentUser();
    if (currentUser) {
      const initials = currentUser.name
        ? currentUser.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)
        : 'U';
      return {
        name: currentUser.name || 'User',
        title: currentUser.role || 'User',
        initials,
      };
    }
    return this.roleLabels[this.roleService.currentRole()];
  });

  navSections = computed(() => {
    const currentRole = this.roleService.currentRole();
    const allowedItems = this.navItems.filter((item) => item.roles.includes(currentRole));

    const orderedSections = [
      'Administration',
      'Clinical',
      'My Health',
      'Programs',
      'Compliance',
      'General',
    ];

    return orderedSections
      .map((sectionName) => {
        return {
          title: sectionName,
          items: allowedItems.filter((item) => item.section === sectionName),
        };
      })
      .filter((section) => section.items.length > 0);
  });

  handleLogout(): void {
    this.authService.logout();
  }

  trackBySection(index: number, section: NavSection): string {
    return section.title;
  }

  trackByItem(index: number, item: NavItem): string {
    return item.path;
  }
}
