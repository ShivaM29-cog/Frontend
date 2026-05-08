import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { DocumentResponse } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';
import { PatientService } from '../../../core/services/patient.service';

@Component({
  selector: 'app-document-approvals',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './document-approvals.component.html',
  styleUrl: './document-approvals.component.scss',
})
export class DocumentApprovalsComponent implements OnInit {
  private patientService = inject(PatientService);

  documents = signal<DocumentResponse[]>([]);
  loading = signal(true);
  error = signal('');
  actionLoading = signal<number | null>(null);

  pendingCount = computed(
    () =>
      this.documents().filter((doc) => doc.verificationStatus?.toUpperCase() === 'PENDING').length,
  );

  ngOnInit(): void {
    this.loadDocuments();
  }

  loadDocuments(): void {
    this.loading.set(true);
    this.error.set('');
    this.patientService.getAllDocuments().subscribe({
      next: (documents) => {
        this.documents.set(documents);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.loading.set(false);
      },
    });
  }

  updateStatus(documentId: number, status: 'APPROVED' | 'REJECTED'): void {
    this.actionLoading.set(documentId);
    this.error.set('');
    this.patientService.updateDocumentStatus(documentId, { status }).subscribe({
      next: (updated) => {
        this.documents.update((documents) =>
          documents.map((doc) => (doc.documentID === updated.documentID ? updated : doc)),
        );
        this.actionLoading.set(null);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.actionLoading.set(null);
      },
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        return 'bg-success-subtle text-success';
      case 'REJECTED':
        return 'bg-danger-subtle text-danger';
      case 'PENDING':
        return 'bg-warning-subtle text-warning';
      default:
        return 'bg-secondary-subtle text-secondary';
    }
  }
}
