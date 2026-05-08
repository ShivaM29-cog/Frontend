import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { DashboardSummary } from '../../../core/models/api.models';
import { normalizeError } from '../../../core/helpers/error.helper';
import { ReportingService } from '../../../core/services/reporting.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private reportingService = inject(ReportingService);

  summary = signal<DashboardSummary | null>(null);
  loading = signal(true);
  error = signal('');

  completionRate = computed(() => {
    const data = this.summary();
    if (!data?.totalAppointments) return 0;
    return Math.round((data.completedAppointments / data.totalAppointments) * 100);
  });

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading.set(true);
    this.error.set('');
    this.reportingService.getDashboardSummary().subscribe({
      next: (summary) => {
        this.summary.set(summary);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(normalizeError(err).message);
        this.loading.set(false);
      },
    });
  }
}
