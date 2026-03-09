import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { TokenService } from '../../core/services/token.service';
import { FormsModule } from '@angular/forms';
import { ExportService } from '../../core/services/export.service';

@Component({
    standalone: true,
    selector: 'app-enterprise-analytics',
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './enterprise-analytics.component.html',
    styles: [`
    .analytics-card { transition: all 0.3s ease; }
    .status-badge { font-size: 0.65rem; text-transform: uppercase; font-weight: 800; }
    .progress-thin { height: 4px; }
    .x-small { font-size: 0.75rem; }
    .text-indigo { color: #6366f1; }
    .bg-indigo-subtle { background-color: #e0e7ff; }
  `]
})
export class EnterpriseAnalyticsComponent implements OnInit {
    refreshPlan: any[] = [];
    fiscalSummary: any[] = [];
    fiscalDetailed: any[] = [];
    softwareRisk: any[] = [];
    isLoading = false;
    activeTab = 'lifecycle'; // lifecycle, fiscal, shadow

    constructor(
        private api: ApiService,
        public token: TokenService,
        private cdr: ChangeDetectorRef,
        private exportSvc: ExportService
    ) { }

    ngOnInit(): void {
        this.loadLifecycleData();
        this.loadFiscalData();
        this.loadShadowITData();
    }

    loadLifecycleData(): void {
        this.isLoading = true;
        this.api.get('dashboard/hardware-refresh-planner').subscribe({
            next: (res: any) => {
                this.refreshPlan = res;
                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: () => this.isLoading = false
        });
    }

    loadFiscalData(): void {
        this.api.get('dashboard/fiscal-depreciation-report').subscribe({
            next: (res: any) => {
                this.fiscalSummary = res.summary;
                this.fiscalDetailed = res.detailedReport;
                this.cdr.detectChanges();
            }
        });
    }

    loadShadowITData(): void {
        this.api.get('dashboard/software-inventory-risk').subscribe({
            next: (res: any) => {
                this.softwareRisk = res;
                this.cdr.detectChanges();
            }
        });
    }

    getUrgentCount(): number {
        return this.refreshPlan.filter(p => p.status === 'URGENT').length;
    }

    getTotalRefreshBudget(): number {
        return this.refreshPlan
            .filter(p => p.status !== 'Healthy')
            .reduce((sum, p) => sum + p.estimatedReplacementCost, 0);
    }

    exportRefreshPlan(): void {
        this.exportSvc.exportToCsv(this.refreshPlan, 'Hardware_Refresh_Planner');
    }

    exportFiscalReport(): void {
        this.exportSvc.exportToCsv(this.fiscalDetailed, 'Asset_Depreciation_Ledger');
    }

    exportShadowITReport(): void {
        this.exportSvc.exportToCsv(this.softwareRisk, 'Shadow_IT_Risk_Report');
    }
}
