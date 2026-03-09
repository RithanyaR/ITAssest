import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
    standalone: true,
    selector: 'app-compliance-report',
    imports: [CommonModule, ConfirmModalComponent],
    templateUrl: './compliance-report.component.html'
})
export class ComplianceReportComponent implements OnInit {

    @ViewChild(ConfirmModalComponent) confirmModal!: ConfirmModalComponent;

    loading = true;
    softwares: any[] = [];

    // Metrics
    totalSpend = 0;
    complianceRiskCount = 0;
    projectedTrueUpCost = 0; // Cost to buy missing licenses

    // Lists
    nonCompliantSoftwares: any[] = [];
    expiringLicenses: any[] = [];
    departmentSpends: any[] = [];

    constructor(
        private api: ApiService,
        public token: TokenService,
        private toast: ToastService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.api.get('software').subscribe((res: any) => {
            this.softwares = res as any[];
            this.calculateMetrics();
            this.loading = false;
            this.cdr.detectChanges();
        });

        this.api.get('software/spend-by-department').subscribe((res: any) => {
            this.departmentSpends = res;
            this.cdr.detectChanges();
        });
    }

    calculateMetrics() {
        this.totalSpend = 0;
        this.complianceRiskCount = 0;
        this.projectedTrueUpCost = 0;
        this.nonCompliantSoftwares = [];

        this.softwares.forEach(sw => {
            this.totalSpend += sw.totalSpend || 0;

            // Check Compliance
            if (!sw.isCompliant && sw.licenseType !== 'Open Source' && sw.licenseType !== 'Freeware') {
                this.complianceRiskCount++;
                this.nonCompliantSoftwares.push(sw);

                // Estimate True-Up Cost (Unit Cost * Shortage)
                // We need average unit cost. TotalSpend / TotalLicenses (if > 0)
                const unitCost = (sw.totalLicenses > 0 && sw.totalSpend > 0)
                    ? (sw.totalSpend / sw.totalLicenses)
                    : 0;

                const shortage = sw.usedLicenses - sw.totalLicenses;
                if (shortage > 0) {
                    this.projectedTrueUpCost += (shortage * unitCost);
                }
            }
        });

        // For expiring licenses, we would need to fetch all licenses or rely on a new endpoint
        // For now, let's assume we fetch them separately or if `software` DTO had them.
        // The current `software` DTO aggregates them, so we can't see individual expiry dates here.
        // We will call the license endpoint for a full audit if needed, or leave it for V2.
        // Let's call `licenses/all` if we had it. Or iterate softwares?
        // Iterating might be heavy. Let's stick to Software Compliance for now.
    }

    getRiskLevel(sw: any): string {
        const shortage = sw.usedLicenses - sw.totalLicenses;
        if (shortage > 10) return 'CRITICAL';
        if (shortage > 5) return 'HIGH';
        return 'MEDIUM';
    }

    reclaimLicenses() {
        this.confirmModal.show();
    }

    onConfirmReclaim() {
        this.api.post('licenses/reclaim', {}).subscribe({
            next: (res: any) => {
                this.toast.success(res.message);
                if (res.count > 0) {
                    this.loadData();
                }
            },
            error: (err) => this.toast.error('Reclamation failed.')
        });
    }
}
