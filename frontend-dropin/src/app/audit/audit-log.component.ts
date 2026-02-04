import { Component } from '@angular/core';
import { AuditLogService } from './audit-log.service';
import { AuditLog } from './audit-log.model';

@Component({
  selector: 'app-audit-log',
  templateUrl: './audit-log.component.html',
  styleUrls: ['./audit-log.component.scss']
})
export class AuditLogComponent {
  logs: AuditLog[] = [];
  loading = false;
  error = '';

  filters = {
    user: '',
    action: '',
    from: '',
    to: ''
  };

  constructor(private audit: AuditLogService) {}

  search(): void {
    this.loading = true;
    this.error = '';
    this.audit.getLogs({
      user: this.filters.user || undefined,
      action: this.filters.action || undefined,
      from: this.filters.from || undefined,
      to: this.filters.to || undefined,
    }).subscribe({
      next: (data) => { this.logs = data; this.loading = false; },
      error: (e) => { this.error = 'Failed to load logs. Check auth/URL/CORS.'; this.loading = false; }
    });
  }

  clear(): void {
    this.filters = { user: '', action: '', from: '', to: '' };
    this.logs = [];
    this.error = '';
  }

  exportCsv(): void {
    this.audit.exportCsv({
      user: this.filters.user || undefined,
      action: this.filters.action || undefined,
      from: this.filters.from || undefined,
      to: this.filters.to || undefined,
    }).subscribe({
      next: (blob) => this.download(blob, 'audit_logs.csv'),
      error: () => this.error = 'Export failed. Check auth/URL/CORS.'
    });
  }

  private download(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
