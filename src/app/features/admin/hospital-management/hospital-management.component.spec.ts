import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { HospitalManagementComponent } from './hospital-management.component';

describe('HospitalManagementComponent', () => {
  let component: HospitalManagementComponent;
  let fixture: ComponentFixture<HospitalManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HospitalManagementComponent],
      providers: testProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(HospitalManagementComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
