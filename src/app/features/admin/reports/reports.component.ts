import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ReportingService } from '../../../core/services/reporting.service';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardSummary, ReportRequest, ReportResponse } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';
import { RoleService } from '../../../core/services/role.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit {
  private reportingService = inject(ReportingService);
  private authService = inject(AuthService);
  private roleService = inject(RoleService);

  summary = signal<DashboardSummary | null>(null);
  reports = signal<ReportResponse[]>([]);
  loadingSummary = signal(true);
  loadingReports = signal(true);
  error = signal('');
  successMsg = signal('');

  // Generate report form
  showGenerateModal = signal(false);
  reportTitle = '';
  reportType = 'SUMMARY';
  generating = signal(false);

  // View report detail
  selectedReport = signal<ReportResponse | null>(null);

  readonly reportTypes = ['SUMMARY', 'COMPLIANCE', 'APPOINTMENT', 'HOSPITAL', 'TREATMENT'];

  isAdmin = computed(() => this.roleService.currentRole() === 'HOSPITAL_ADMINISTRATOR');
  pageTitle = computed(() =>
    this.roleService.currentRole() === 'PROGRAM_MANAGER'
      ? 'Program Reporting Dashboard'
      : 'Admin Reporting Dashboard',
  );
  totalComplianceChecks = computed(() => {
    const s = this.summary();
    if (!s) return 0;
    return this.numberOrFallback(
      s.totalComplianceChecks,
      s.compliancePass + s.complianceFail + s.compliancePending,
    );
  });
  openComplianceChecks = computed(() => {
    const s = this.summary();
    if (!s) return 0;
    return this.numberOrFallback(s.openComplianceChecks, s.compliancePending);
  });
  attentionNeeded = computed(() => {
    const s = this.summary();
    if (!s) return 0;
    return this.numberOrFallback(s.attentionNeeded, s.pendingAppointments + s.complianceFail);
  });
  failedCompliance = computed(() => {
    const s = this.summary();
    if (!s) return 0;
    return this.numberOrFallback(s.failedCompliance, s.complianceFail);
  });

  ngOnInit(): void {
    this.loadDashboard();
    this.loadReports();
  }

  refreshAll(): void {
    this.error.set('');
    this.successMsg.set('');
    this.loadDashboard();
    this.loadReports();
  }

  loadDashboard(): void {
    this.loadingSummary.set(true);
    this.reportingService.getDashboardSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loadingSummary.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.loadingSummary.set(false);
      },
    });
  }

  loadReports(): void {
    this.loadingReports.set(true);
    this.reportingService.getAllReports().subscribe({
      next: (data) => {
        this.reports.set(data);
        this.loadingReports.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.loadingReports.set(false);
      },
    });
  }

  openGenerateModal(): void {
    if (!this.isAdmin()) return;
    this.reportTitle = '';
    this.reportType = 'SUMMARY';
    this.showGenerateModal.set(true);
  }

  closeGenerateModal(): void {
    this.showGenerateModal.set(false);
  }

  generateReport(): void {
    if (!this.isAdmin()) return;
    if (!this.reportTitle.trim()) return;

    const currentUser = this.authService.currentUser();
    if (!currentUser) return;

    this.generating.set(true);
    const req: ReportRequest = { title: this.reportTitle, type: this.reportType };

    this.reportingService.generateReport(req, currentUser.userID).subscribe({
      next: () => {
        this.generating.set(false);
        this.showGenerateModal.set(false);
        this.successMsg.set('Report generated successfully!');
        this.loadReports();
        setTimeout(() => this.successMsg.set(''), 4000);
      },
      error: (err) => {
        this.generating.set(false);
        this.error.set(normalizeError(err).message);
      },
    });
  }

  deleteReport(id: number): void {
    if (!this.isAdmin()) return;
    this.reportingService.deleteReport(id).subscribe({
      next: () => {
        this.successMsg.set('Report deleted.');
        this.loadReports();
        if (this.selectedReport()?.reportId === id) {
          this.selectedReport.set(null);
        }
        setTimeout(() => this.successMsg.set(''), 4000);
      },
      error: (err) => this.error.set(normalizeError(err).message),
    });
  }

  viewReport(report: ReportResponse): void {
    this.selectedReport.set(report);
  }

  closeDetail(): void {
    this.selectedReport.set(null);
  }

  getTypeBadgeClass(type: string): string {
    switch (type?.toUpperCase()) {
      case 'SUMMARY':
        return 'badge-summary';
      case 'COMPLIANCE':
        return 'badge-compliance';
      case 'APPOINTMENT':
        return 'badge-appointment';
      case 'HOSPITAL':
        return 'badge-hospital';
      case 'TREATMENT':
        return 'badge-treatment';
      default:
        return 'badge-summary';
    }
  }

  get complianceRate(): number {
    const s = this.summary();
    if (!s) return 0;
    const total = s.compliancePass + s.complianceFail + s.compliancePending;
    if (total === 0) return 0;
    return Math.round((s.compliancePass / total) * 100);
  }

  get appointmentCompletionRate(): number {
    const s = this.summary();
    if (!s) return 0;
    if (s.totalAppointments === 0) return 0;
    return Math.round((s.completedAppointments / s.totalAppointments) * 100);
  }

  get appointmentCancellationRate(): number {
    const s = this.summary();
    if (!s?.totalAppointments) return 0;
    return Math.round((s.cancelledAppointments / s.totalAppointments) * 100);
  }

  get bedPerHospital(): number {
    const s = this.summary();
    if (!s?.totalHospitals) return 0;
    return Math.round(s.totalBeds / s.totalHospitals);
  }

  get appointmentsPerDoctor(): number {
    const s = this.summary();
    if (!s?.totalDoctors) return 0;
    return Math.round(s.totalAppointments / s.totalDoctors);
  }

  get treatmentsPerPatient(): number {
    const s = this.summary();
    if (!s?.totalPatients) return 0;
    return Math.round((s.totalTreatments / s.totalPatients) * 10) / 10;
  }

  private numberOrFallback(value: number | null | undefined, fallback: number): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  }
}
