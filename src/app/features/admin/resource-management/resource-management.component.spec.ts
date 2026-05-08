import { ComponentFixture, TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';

import { ResourceManagementComponent } from './resource-management.component';

describe('ResourceManagementComponent', () => {
  let component: ResourceManagementComponent;
  let fixture: ComponentFixture<ResourceManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResourceManagementComponent],
      providers: testProviders,
    }).compileComponents();

    fixture = TestBed.createComponent(ResourceManagementComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
