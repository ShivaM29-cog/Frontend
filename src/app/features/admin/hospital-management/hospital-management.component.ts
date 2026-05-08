import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { HospitalService } from '../../../core/services/hospital.service';
import { HospitalResponse } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-hospital-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LucideAngularModule],
  templateUrl: './hospital-management.component.html',
  styleUrls: ['./hospital-management.component.scss']
})
export class HospitalManagementComponent implements OnInit {
  private fb = inject(FormBuilder);
  private hospitalService = inject(HospitalService);

  // UI State Signals
  isLoading = signal(false);
  errorMessage = signal('');
  showSuccess = signal(false);
  successMessage = signal('');
  
  // Modal State Signals
  isModalOpen = signal(false);
  isEditing = signal(false);
  editingId = signal<number | null>(null);

  // Delete Interceptor Signal
  showDeleteConfirmation = signal<number | null>(null);

  hospitalForm: FormGroup;
  searchTerm = signal('');

  // Pagination Signals
  currentPage = signal(1);
  pageSize = signal(5);

  // Real data from backend
  private hospitalsData = signal<HospitalResponse[]>([]);

  constructor() {
    this.hospitalForm = this.fb.group({
      name: ['', [Validators.required]],
      location: ['', [Validators.required]],
      capacity: [null, [Validators.required, Validators.min(1), Validators.max(10000)]],
      status: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadHospitals();
  }

  loadHospitals(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.hospitalService.getAll().subscribe({
      next: (data) => {
        this.hospitalsData.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(normalizeError(err).message);
        this.isLoading.set(false);
      }
    });
  }

  // 1. FILTERING
  filteredHospitals = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.hospitalsData();
    
    return this.hospitalsData().filter(h => 
      h.name.toLowerCase().includes(term) || 
      h.location.toLowerCase().includes(term) ||
      h.hospitalID.toString().includes(term)
    );
  });

  // 2. PAGINATION
  totalPages = computed(() => Math.ceil(this.filteredHospitals().length / this.pageSize()) || 1);
  pageNumbers = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  startIndex = computed(() => (this.currentPage() - 1) * this.pageSize() + 1);
  endIndex = computed(() => Math.min(this.currentPage() * this.pageSize(), this.filteredHospitals().length));

  paginatedHospitals = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredHospitals().slice(start, start + this.pageSize());
  });

  // --- ACTIONS ---

  searchHospitals(query: string): void {
    this.searchTerm.set(query);
    this.currentPage.set(1);
  }

  goToPage(page: number) { this.currentPage.set(page); }
  previousPage() { if (this.currentPage() > 1) this.currentPage.update(p => p - 1); }
  nextPage() { if (this.currentPage() < this.totalPages()) this.currentPage.update(p => p + 1); }

  deleteHospital(id: number): void {
    this.showDeleteConfirmation.set(id);
  }

  executeDelete(): void {
    const id = this.showDeleteConfirmation();
    if (id) {
      this.hospitalService.delete(id).subscribe({
        next: () => {
          this.triggerSuccess('Hospital successfully deleted.');
          this.showDeleteConfirmation.set(null);
          this.loadHospitals();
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
    if (this.hospitalForm.valid) {
      const formValue = this.hospitalForm.value;
      
      if (this.isEditing() && this.editingId()) {
        this.hospitalService.update(this.editingId()!, formValue).subscribe({
          next: () => {
            this.triggerSuccess('Hospital details updated successfully.');
            this.closeModal();
            this.loadHospitals();
          },
          error: (err) => this.errorMessage.set(normalizeError(err).message)
        });
      } else {
        this.hospitalService.create(formValue).subscribe({
          next: () => {
            this.triggerSuccess('New hospital registered successfully.');
            this.closeModal();
            this.loadHospitals();
          },
          error: (err) => this.errorMessage.set(normalizeError(err).message)
        });
      }
    } else {
      this.hospitalForm.markAllAsTouched();
    }
  }

  openCreateModal(): void {
    this.hospitalForm.reset({ status: '' });
    this.isEditing.set(false);
    this.editingId.set(null);
    this.isModalOpen.set(true);
  }

  openEditModal(hospital: HospitalResponse): void {
    this.isEditing.set(true);
    this.editingId.set(hospital.hospitalID);
    this.hospitalForm.patchValue({
      name: hospital.name,
      location: hospital.location,
      capacity: hospital.capacity,
      status: hospital.status
    });
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.hospitalForm.reset();
    this.errorMessage.set('');
  }

  private triggerSuccess(message: string): void {
    this.successMessage.set(message);
    this.showSuccess.set(true);
    setTimeout(() => this.showSuccess.set(false), 4000);
  }
}