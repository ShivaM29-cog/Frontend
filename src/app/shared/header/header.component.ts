import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { RoleService, UserRole } from '../../core/services/role.service';

interface RoleDisplay {
  id: UserRole;
  name: string;
  desc: string;
  bg: string;
  text: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent {
  roleService = inject(RoleService);
  isDropdownOpen = false;
  hasUnreadNotifications = true;

  availableRoles: RoleDisplay[] = [
    {
      id: 'HOSPITAL_ADMINISTRATOR',
      name: 'Hospital Admin',
      desc: 'Hospitals & resources',
      bg: '#f3e8ff',
      text: '#7e22ce',
    },
    { id: 'DOCTOR', name: 'Doctor', desc: 'Clinical & schedule', bg: '#e0f2fe', text: '#0284c7' },
    {
      id: 'PATIENT',
      name: 'Patient',
      desc: 'Profile & appointments',
      bg: '#fef3c7',
      text: '#b45309',
    },
    {
      id: 'PROGRAM_MANAGER',
      name: 'Program Mgr',
      desc: 'Analytics & reports',
      bg: '#dcfce7',
      text: '#15803d',
    },
    {
      id: 'COMPLIANCE_OFFICER',
      name: 'Compliance',
      desc: 'Compliance logging',
      bg: '#ffe4e6',
      text: '#be123c',
    },
    {
      id: 'GOVERNMENT_AUDITOR',
      name: 'Gov Auditor',
      desc: 'Audit timeline',
      bg: '#e0e7ff',
      text: '#4338ca',
    },
  ];

  // This computed signal guarantees the UI updates instantly without clicking
  currentRoleDisplay = computed(() => {
    const currentId = this.roleService.currentRole();
    return this.availableRoles.find((r) => r.id === currentId) || this.availableRoles[0];
  });

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  switchRole(roleId: UserRole) {
    this.roleService.setRole(roleId);
    this.isDropdownOpen = false;
  }
}
