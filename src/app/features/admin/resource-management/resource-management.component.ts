import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ResourceService } from '../../../core/services/resource.service';
import { HospitalService } from '../../../core/services/hospital.service';
import { ResourceResponse, HospitalResponse } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-resource-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LucideAngularModule],
  templateUrl: './resource-management.component.html',
  styleUrls: ['./resource-management.component.scss']
})
export class ResourceManagementComponent implements OnInit {
  private fb = inject(FormBuilder);
  private resourceService = inject(ResourceService);
  private hospitalService = inject(HospitalService);

  // UI State Signals
  showSuccess = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  isLoading = signal(false);
  
  // Modal State Signals
  isModalOpen = signal(false);
  isEditing = signal(false);
  editingId = signal<number | null>(null);
  showDeleteConfirmation = signal<number | null>(null);

  resourceForm: FormGroup;
  
  // Search & Pagination
  searchTerm = signal('');
  currentPage = signal(1);
  pageSize = signal(5);

  // Real data
  hospitals = signal<HospitalResponse[]>([]);
  private resourcesData = signal<ResourceResponse[]>([]);

  constructor() {
    this.resourceForm = this.fb.group({
      hospitalID: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      type: ['', [Validators.required]],
      quantity: [null, [Validators.required, Validators.min(1), Validators.max(100000)]],
      status: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadResources();
    this.loadHospitals();
  }

  loadResources(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.resourceService.getAll().subscribe({
      next: (data) => {
        this.resourcesData.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(normalizeError(err).message);
        this.isLoading.set(false);
      }
    });
  }

  loadHospitals(): void {
    this.hospitalService.getAll().subscribe({
      next: (data) => this.hospitals.set(data),
      error: () => {} // non-critical
    });
  }

  // --- SEARCHING & PAGINATION ---
  filteredResources = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.resourcesData();
    
    return this.resourcesData().filter(r => 
      r.resourceID.toString().includes(term) ||
      r.hospitalName?.toLowerCase().includes(term) ||
      r.type.toLowerCase().includes(term)
    );
  });

  totalPages = computed(() => Math.ceil(this.filteredResources().length / this.pageSize()) || 1);
  pageNumbers = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  startIndex = computed(() => (this.currentPage() - 1) * this.pageSize() + 1);
  endIndex = computed(() => Math.min(this.currentPage() * this.pageSize(), this.filteredResources().length));

  paginatedResources = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredResources().slice(start, start + this.pageSize());
  });

  updateSearch(query: string) {
    this.searchTerm.set(query);
    this.currentPage.set(1);
  }

  goToPage(page: number) { this.currentPage.set(page); }
  previousPage() { if (this.currentPage() > 1) this.currentPage.update(p => p - 1); }
  nextPage() { if (this.currentPage() < this.totalPages()) this.currentPage.update(p => p + 1); }

  // --- CRUD OPERATIONS ---
  deleteResource(id: number): void {
    this.showDeleteConfirmation.set(id);
  }

  executeDelete(): void {
    const id = this.showDeleteConfirmation();
    if (id) {
      this.resourceService.delete(id).subscribe({
        next: () => {
          this.triggerSuccess('Resource successfully removed.');
          this.showDeleteConfirmation.set(null);
          this.loadResources();
        },
        error: (err) => {
          this.errorMessage.set(normalizeError(err).message);
          this.showDeleteConfirmation.set(null);
        }
      });
    }
  }

  cancelDelete(): void {
    this.showDeleteConfirmation.set(null);
  }

  onSubmit(): void {
    if (this.resourceForm.valid) {
      const formValue = this.resourceForm.value;
      const request = {
        hospitalID: parseInt(formValue.hospitalID),
        type: formValue.type,
        quantity: formValue.quantity,
        status: formValue.status
      };
      
      if (this.isEditing() && this.editingId()) {
        this.resourceService.update(this.editingId()!, request).subscribe({
          next: () => {
            this.triggerSuccess('Resource details updated.');
            this.closeModal();
            this.loadResources();
          },
          error: (err) => this.errorMessage.set(normalizeError(err).message)
        });
      } else {
        this.resourceService.create(request).subscribe({
          next: () => {
            this.triggerSuccess('New resource allocated successfully.');
            this.closeModal();
            this.loadResources();
          },
          error: (err) => this.errorMessage.set(normalizeError(err).message)
        });
      }
    } else {
      this.resourceForm.markAllAsTouched();
    }
  }

  // --- MODAL CONTROLS ---
  openCreateModal(): void {
    this.resourceForm.reset({ hospitalID: '', type: '', status: '' });
    this.isEditing.set(false);
    this.editingId.set(null);
    this.isModalOpen.set(true);
  }

  openEditModal(resource: ResourceResponse): void {
    this.isEditing.set(true);
    this.editingId.set(resource.resourceID);
    this.resourceForm.patchValue({
      hospitalID: resource.hospitalID,
      type: resource.type,
      quantity: resource.quantity,
      status: resource.status
    });
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.resourceForm.reset();
  }

  private triggerSuccess(message: string): void {
    this.successMessage.set(message);
    this.showSuccess.set(true);
    setTimeout(() => this.showSuccess.set(false), 3000);
  }
}