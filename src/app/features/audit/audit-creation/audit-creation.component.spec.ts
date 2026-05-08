import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { AuditCreationComponent } from './audit-creation.component';

describe('AuditCreationComponent', () => {
  let component: AuditCreationComponent;
  let fixture: ComponentFixture<AuditCreationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditCreationComponent],
      providers: testProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(AuditCreationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
