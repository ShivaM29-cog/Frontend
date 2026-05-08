import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { ComplianceLogComponent } from './compliance-log.component';

describe('ComplianceLogComponent', () => {
  let component: ComplianceLogComponent;
  let fixture: ComponentFixture<ComplianceLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComplianceLogComponent],
      providers: testProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(ComplianceLogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
