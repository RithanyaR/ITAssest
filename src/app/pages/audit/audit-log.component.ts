import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { TokenService } from '../../core/services/token.service';
import { ToastService } from '../../core/services/toast.service';
import { ExportService } from '../../core/services/export.service';

@Component({
    standalone: true,
    selector: 'app-audit-log',
    imports: [CommonModule, FormsModule],
    templateUrl: './audit-log.component.html'
})
export class AuditLogComponent implements OnInit {
    logs: any[] = [];
    filteredLogs: any[] = [];
    isLoading = true;
    searchTerm = '';
    resourceFilter = '';

    constructor(
        private api: ApiService,
        public token: TokenService,
        private toast: ToastService,
        private cdr: ChangeDetectorRef,
        private exportSvc: ExportService
    ) { }

    intervalId: any;

    ngOnInit(): void {
        this.loadLogs();
        // Real-time polling every 10 seconds
        this.intervalId = setInterval(() => {
            this.loadLogs(true); // silent load
        }, 10000);
    }

    ngOnDestroy() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }

    loadLogs(silent = false) {
        if (!silent) this.isLoading = true;
        this.api.get('audit').subscribe({
            next: (res: any) => {
                this.logs = res;
                this.applyFilter();
                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: () => {
                this.isLoading = false;
                this.cdr.detectChanges();
                this.toast.error('Error loading audit logs. Ensure you have Admin permissions.');
            }
        });
    }

    applyFilter() {
        this.filteredLogs = this.logs.filter(log => {
            const matchesSearch = !this.searchTerm ||
                (log.details?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                    log.userName?.toLowerCase().includes(this.searchTerm.toLowerCase()));

            const matchesResource = !this.resourceFilter || log.resource === this.resourceFilter;

            return matchesSearch && matchesResource;
        });
    }

    getActionClass(action: string) {
        if (!action) return 'bg-secondary';
        const a = action.toLowerCase();
        if (a.includes('create') || a.includes('onboard')) return 'bg-success';
        if (a.includes('update') || a.includes('assign')) return 'bg-info';
        if (a.includes('delete') || a.includes('exit')) return 'bg-danger';
        return 'bg-warning text-dark';
    }

    exportToCsv() {
        this.exportSvc.exportToCsv(this.filteredLogs, 'System_Audit_Logs_Export');
    }
}
