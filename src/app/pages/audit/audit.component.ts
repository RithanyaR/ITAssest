import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { TokenService } from '../../core/services/token.service';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';
import { ExportService } from '../../core/services/export.service';
import { ActivatedRoute } from '@angular/router';

@Component({
    standalone: true,
    selector: 'app-audit',
    imports: [CommonModule, FormsModule],
    templateUrl: './audit.component.html',
    styles: [`
    .audit-card { transition: all 0.2s ease; border-left: 4px solid transparent; }
    .audit-card:hover { transform: translateX(5px); }
    .status-licensed { border-left-color: #22c55e; }
    .status-unlicensed { border-left-color: #ef4444; }
    .status-prohibited { border-left-color: #000; background-color: #fff1f2; }
    .x-small { font-size: 0.75rem; }
    .uppercase { text-transform: uppercase; letter-spacing: 0.5px; }
  `]
})
export class AuditComponent implements OnInit {
    auditRecords: any[] = [];
    filteredRecords: any[] = [];
    isLoading = false;
    searchTerm = '';
    filterType = 'all'; // all, unlicensed, prohibited

    constructor(
        private api: ApiService,
        public token: TokenService,
        private cdr: ChangeDetectorRef,
        private toast: ToastService,
        private exportSvc: ExportService,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        this.loadAuditData();
        this.route.queryParams.subscribe(params => {
            if (params['filter']) {
                this.filterType = params['filter'];
                this.applyFilters();
            }
        });
    }

    loadAuditData(): void {
        this.isLoading = true;
        this.api.get('dashboard/software-audit').subscribe({
            next: (res: any) => {
                this.auditRecords = res;
                this.applyFilters();
                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: () => {
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    applyFilters(): void {
        this.filteredRecords = this.auditRecords.filter(r => {
            const matchesSearch = !this.searchTerm ||
                r.assetTag.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                r.softwareName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                r.assignedTo.toLowerCase().includes(this.searchTerm.toLowerCase());

            const matchesType = this.filterType === 'all' ||
                (this.filterType === 'unlicensed' && r.licenseStatus === 'Unlicensed') ||
                (this.filterType === 'prohibited' && r.isProhibited);

            return matchesSearch && matchesType;
        });
    }

    onFilterChange(type: string): void {
        this.filterType = type;
        this.applyFilters();
    }

    onSearch(): void {
        this.applyFilters();
    }

    getUnlicensedCount(): number {
        return this.auditRecords.filter(r => r.licenseStatus === 'Unlicensed').length;
    }

    reclaimInstallation(id: number): void {
        if (!confirm('Are you sure you want to reclaim this software license? This will mark the software as uninstalled on this asset.')) return;

        this.api.post(`dashboard/reclaim-installation/${id}`, {}).subscribe({
            next: (res: any) => {
                this.toast.success(res.message);
                this.loadAuditData();
            },
            error: () => this.toast.error('Failed to reclaim license')
        });
    }

    exportToCsv(): void {
        this.exportSvc.exportToCsv(this.filteredRecords, 'Software_Audit_Compliance_Export');
    }

    reconcileLicenses(): void {
        if (!confirm('Run auto-reconciliation? This will attempt to match all Unlicensed installations to available license keys.')) return;

        this.isLoading = true;
        this.api.post('software/reconcile', {}).subscribe({
            next: (res: any) => {
                this.toast.success(res.message);
                this.loadAuditData();
            },
            error: () => {
                this.toast.error('Reconciliation failed.');
                this.isLoading = false;
            }
        });
    }
}
