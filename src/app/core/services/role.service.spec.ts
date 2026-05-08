import { TestBed } from '@angular/core/testing';

import { RoleService } from './role.service';

describe('Role', () => {
  let service: RoleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RoleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('normalizes admin role variants to hospital administrator', () => {
    for (const role of ['ADMIN', 'Admin', 'ROLE_ADMIN', 'Hospital Admin', 'hospital-administrator']) {
      service.setRole(role);

      expect(service.currentRole()).toBe('HOSPITAL_ADMINISTRATOR');
    }
  });
});
