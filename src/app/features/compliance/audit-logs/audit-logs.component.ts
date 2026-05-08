import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ComplianceService } from '../../../core/services/compliance.service';
import { AuditLogResponse } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './audit-logs.component.html',
  styleUrls: ['./audit-logs.component.scss']
})
export class AuditLogsComponent implements OnInit {
  private complianceService = inject(ComplianceService);

  searchTerm = signal('');
  isLoading = signal(true);
  error = signal('');
  
  // Pagination State
  currentPage = signal(1);
  pageSize = signal(5);

  private logsSignal = signal<AuditLogResponse[]>([]);

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    this.isLoading.set(true);
    this.error.set('');
    this.complianceService.getAuditLogs().subscribe({
      next: (data) => {
        this.logsSignal.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.isLoading.set(false);
      }
    });
  }

  filteredLogs = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const logs = this.logsSignal();
    
    if (!term) return logs;
    
    return logs.filter(log => 
      log.action?.toLowerCase().includes(term) ||
      log.resource?.toLowerCase().includes(term) ||
      log.userName?.toLowerCase().includes(term) ||
      log.userId?.toString().includes(term)
    );
  });

  totalPages = computed(() => Math.ceil(this.filteredLogs().length / this.pageSize()) || 1);
  
  pageNumbers = computed(() => {
    const pages = [];
    for (let i = 1; i <= this.totalPages(); i++) pages.push(i);
    return pages;
  });

  startIndex = computed(() => (this.currentPage() - 1) * this.pageSize() + 1);
  endIndex = computed(() => Math.min(this.currentPage() * this.pageSize(), this.filteredLogs().length));

  paginatedLogs = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    const end = start + this.pageSize();
    return this.filteredLogs().slice(start, end);
  });

  updateSearch(term: string) {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  goToPage(page: number) {
    this.currentPage.set(page);
  }

  previousPage() {
    if (this.currentPage() > 1) this.currentPage.update(p => p - 1);
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) this.currentPage.update(p => p + 1);
  }

  isFailure(action: string): boolean {
    return action?.toUpperCase().includes('FAILED');
  }

  formatAction(action: string): string {
    const cleanAction = action?.replace('_FAILED', '') || '';
    const actionMap: { [key: string]: string } = {
      'UPLOADDOCUMENT': 'UPLOAD_DOCUMENT',
      'GETMEDICALHISTORY': 'GET_MEDICAL_HISTORY',
      'GETMEDICALSUMMARY': 'GET_MEDICAL_SUMMARY'
    };
    return actionMap[cleanAction] || cleanAction;
  }

  trackByAuditId(index: number, log: AuditLogResponse): number {
    return log.auditLogID;
  }
}