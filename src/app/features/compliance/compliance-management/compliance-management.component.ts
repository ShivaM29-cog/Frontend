import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ComplianceService } from '../../../core/services/compliance.service';
import { AuthService } from '../../../core/services/auth.service';
import { ComplianceResponse } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

type SortColumn = 'complianceID' | 'date';
type SortDirection = 'asc' | 'desc';

const notPastDateValidator = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const selectedDate = new Date(`${control.value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selectedDate < today ? { pastDate: true } : null;
};

@Component({
  selector: 'app-compliance-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LucideAngularModule],
  templateUrl: './compliance-management.component.html',
  styleUrls: ['./compliance-management.component.scss']
})
export class ComplianceManagementComponent implements OnInit {
  private fb = inject(FormBuilder);
  private complianceService = inject(ComplianceService);
  private authService = inject(AuthService);
  
  searchTerm = signal('');
  sortColumn = signal<SortColumn>('date');
  sortDirection = signal<SortDirection>('asc');
  
  currentPage = signal(1);
  pageSize = signal(5);

  editingRecord = signal<ComplianceResponse | null>(null);
  showSuccess = signal(false);
  isLoading = signal(true);
  error = signal('');
  updateForm: FormGroup;
  today = new Date().toISOString().slice(0, 10);

  statuses = ['Pending', 'Pass', 'Fail'];

  private records = signal<ComplianceResponse[]>([]);

  constructor() {
    this.updateForm = this.fb.group({
      entityId: [{ value: '', disabled: true }],
      type: [{ value: '', disabled: true }, Validators.required],
      date: ['', [Validators.required, notPastDateValidator]],
      result: ['', Validators.required],
      notes: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadRecords();
  }

  loadRecords(): void {
    this.isLoading.set(true);
    this.error.set('');
    this.complianceService.search().subscribe({
      next: (data) => {
        this.records.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.isLoading.set(false);
      }
    });
  }

  filteredRecords = computed(() => {
    const term = this.searchTerm().toLowerCase();
    let recs = this.records();
    if (term) {
      recs = recs.filter(r => 
        r.complianceID?.toString().includes(term) ||
        r.entityId?.includes(term) || 
        r.type?.toLowerCase().includes(term)
      );
    }
    return recs;
  });

  sortedRecords = computed(() => {
    const recs = [...this.filteredRecords()];
    const col = this.sortColumn();
    const dir = this.sortDirection() === 'asc' ? 1 : -1;

    return recs.sort((a, b) => {
      if (col === 'date') {
        return (new Date(a.date).getTime() - new Date(b.date).getTime()) * dir;
      }
      if (col === 'complianceID') {
        return (a.complianceID - b.complianceID) * dir;
      }
      return 0;
    });
  });

  totalPages = computed(() => Math.ceil(this.sortedRecords().length / this.pageSize()) || 1);
  pageNumbers = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  startIndex = computed(() => (this.currentPage() - 1) * this.pageSize() + 1);
  endIndex = computed(() => Math.min(this.currentPage() * this.pageSize(), this.sortedRecords().length));

  paginatedRecords = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.sortedRecords().slice(start, start + this.pageSize());
  });

  updateSearch(term: string) {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  toggleSort(column: SortColumn) {
    if (this.sortColumn() === column) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
  }

  goToPage(page: number) { this.currentPage.set(page); }
  previousPage() { if (this.currentPage() > 1) this.currentPage.update(p => p - 1); }
  nextPage() { if (this.currentPage() < this.totalPages()) this.currentPage.update(p => p + 1); }

  openEditModal(record: ComplianceResponse) {
    this.error.set('');
    this.updateForm.patchValue({
      entityId: record.entityId,
      type: record.type,
      date: record.date,
      result: record.result,
      notes: record.notes
    });
    this.editingRecord.set(record);
  }

  closeEditModal() {
    this.editingRecord.set(null);
    this.updateForm.reset();
  }

  onSubmitUpdate() {
    if (this.updateForm.valid && this.editingRecord()) {
      const user = this.authService.currentUser();
      if (!user) return;

      const raw = this.updateForm.getRawValue();
      this.complianceService.update(this.editingRecord()!.complianceID, {
        entityId: raw.entityId,
        type: raw.type,
        result: raw.result,
        notes: raw.notes,
        date: raw.date
      }, user.userID).subscribe({
        next: () => {
          this.showSuccess.set(true);
          this.closeEditModal();
          this.loadRecords();
          setTimeout(() => this.showSuccess.set(false), 3000);
        },
        error: (err) => this.error.set(normalizeError(err).message)
      });
    } else {
      this.updateForm.markAllAsTouched();
    }
  }
}
