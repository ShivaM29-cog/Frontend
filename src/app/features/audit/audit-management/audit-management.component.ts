import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { AuditService } from '../../../core/services/audit.service';
import { AuthService } from '../../../core/services/auth.service';
import { AuditResponse } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

type AuditStatus = 'Scheduled' | 'In-Progress' | 'Completed';
type SortColumn = 'auditID' | 'date' | 'officerId';
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-audit-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LucideAngularModule],
  templateUrl: './audit-management.component.html',
  styleUrls: ['./audit-management.component.scss']
})
export class AuditManagementComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auditService = inject(AuditService);
  private authService = inject(AuthService);
  
  searchTerm = signal('');
  sortColumn = signal<SortColumn>('date');
  sortDirection = signal<SortDirection>('desc');

  currentPage = signal(1);
  pageSize = signal(5);

  editingRecord = signal<AuditResponse | null>(null);
  showSuccess = signal(false);
  showConfirmation = signal(false);
  isLoading = signal(true);
  error = signal('');
  updateForm: FormGroup;

  private auditsData = signal<AuditResponse[]>([]);

  constructor() {
    this.updateForm = this.fb.group({
      scope: [{ value: '', disabled: true }],
      findings: ['', Validators.required],
      status: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadAudits();
  }

  loadAudits(): void {
    this.isLoading.set(true);
    this.error.set('');
    this.auditService.getAll().subscribe({
      next: (data) => {
        this.auditsData.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.isLoading.set(false);
      }
    });
  }

  allowedStatuses = computed<AuditStatus[]>(() => {
    const record = this.editingRecord();
    if (!record) return [];

    switch (record.status) {
      case 'Scheduled': return ['Scheduled', 'In-Progress'];
      case 'In-Progress': return ['In-Progress', 'Completed'];
      case 'Completed': return ['Completed']; 
      default: return [];
    }
  });

  filteredRecords = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const records = this.auditsData();
    if (!term) return records;
    return records.filter(r => 
      r.auditID?.toString().includes(term) || 
      r.scope?.toLowerCase().includes(term) ||
      r.officerName?.toLowerCase().includes(term)
    );
  });

  sortedRecords = computed(() => {
    const records = [...this.filteredRecords()];
    const col = this.sortColumn();
    const dir = this.sortDirection() === 'asc' ? 1 : -1;

    return records.sort((a, b) => {
      if (col === 'auditID') return (a.auditID - b.auditID) * dir;
      if (col === 'officerId') return (a.officerId - b.officerId) * dir;
      if (col === 'date') {
        return (new Date(a.date).getTime() - new Date(b.date).getTime()) * dir;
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

  updateSearch(term: string) { this.searchTerm.set(term); this.currentPage.set(1); }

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

  openEditModal(record: AuditResponse) {
    this.updateForm.patchValue({
      scope: record.scope,
      findings: record.findings,
      status: record.status
    });
    this.editingRecord.set(record);
  }

  closeEditModal() {
    this.editingRecord.set(null);
    this.updateForm.reset();
    this.showConfirmation.set(false);
  }

  onSubmitUpdate() {
    if (this.updateForm.valid && this.editingRecord()) {
      const newStatus = this.updateForm.get('status')?.value;
      const oldStatus = this.editingRecord()?.status;

      if (newStatus === 'Completed' && oldStatus !== 'Completed') {
        this.showConfirmation.set(true);
      } else {
        this.executeSave();
      }
    } else {
      this.updateForm.markAllAsTouched();
    }
  }

  executeSave() {
    const record = this.editingRecord();
    const user = this.authService.currentUser();
    if (!record || !user) return;

    const raw = this.updateForm.getRawValue();
    this.auditService.update(record.auditID, {
      officerId: record.officerId,
      scope: raw.scope,
      findings: raw.findings,
      status: raw.status
    }, user.userID).subscribe({
      next: () => {
        this.showSuccess.set(true);
        this.closeEditModal();
        this.showConfirmation.set(false);
        this.loadAudits();
        setTimeout(() => this.showSuccess.set(false), 3000);
      },
      error: (err) => this.error.set(normalizeError(err).message)
    });
  }

  confirmCompletion() {
    this.executeSave();
  }

  cancelCompletion() {
    this.showConfirmation.set(false);
  }
}