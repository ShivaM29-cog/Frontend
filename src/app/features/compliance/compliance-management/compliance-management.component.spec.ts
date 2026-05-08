import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { ComplianceManagementComponent } from './compliance-management.component';

describe('ComplianceManagementComponent', () => {
  let component: ComplianceManagementComponent;
  let fixture: ComponentFixture<ComplianceManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComplianceManagementComponent],
      providers: testProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(ComplianceManagementComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
