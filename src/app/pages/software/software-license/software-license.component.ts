import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { TokenService } from '../../../core/services/token.service';

@Component({
    standalone: true,
    selector: 'app-software-license',
    imports: [CommonModule, FormsModule],
    templateUrl: './software-license.component.html'
})
export class SoftwareLicenseComponent implements OnInit {

    softwares: any[] = [];
    licenses: any[] = [];
    selectedSoftwareId: any = "";
    selectedSoftware: any = null;

    // Stats
    totalSeats = 0;
    usedSeats = 0;
    totalSpend = 0;
    complianceScore = 100;

    // Form
    newLicenseKey = '';
    newLicenseSeats = 1;
    newLicenseExpiry = '';
    newLicenseCost = 0;
    newInvoiceNumber = '';
    newVendorContact = '';
    newIsSubscription = false;
    newBillingCycle = 'Yearly';

    constructor(
        private api: ApiService,
        private toast: ToastService,
        public token: TokenService
    ) { }

    ngOnInit(): void {
        this.loadSoftwares();
    }

    loadSoftwares() {
        this.api.get('software').subscribe((res: any) => this.softwares = res as any[]);
    }

    loadLicenses() {
        if (!this.selectedSoftwareId) {
            this.licenses = [];
            this.selectedSoftware = null;
            return;
        };
        this.selectedSoftware = this.softwares.find(s => s.softwareId == this.selectedSoftwareId);
        this.api.get(`licenses/software/${this.selectedSoftwareId}`)
            .subscribe((res: any) => {
                this.licenses = res as any[];
                this.calculateStats();
            });
    }

    calculateStats() {
        this.totalSeats = this.licenses.reduce((acc, l) => acc + l.totalLicenses, 0);
        this.usedSeats = this.licenses.reduce((acc, l) => acc + l.usedLicenses, 0);
        this.totalSpend = this.licenses.reduce((acc, l) => acc + (l.purchaseCost || 0), 0);

        if (this.totalSeats > 0) {
            this.complianceScore = Math.round(((this.totalSeats - this.usedSeats) / this.totalSeats) * 100);
        } else {
            this.complianceScore = 100;
        }
    }

    purchaseLicense() {
        if (!this.selectedSoftwareId || !this.newLicenseKey) return;

        const payload = {
            softwareId: this.selectedSoftwareId,
            licenseKey: this.newLicenseKey,
            totalLicenses: this.newLicenseSeats,
            expiryDate: this.newLicenseExpiry || new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
            purchaseCost: this.newLicenseCost,
            invoiceNumber: this.newInvoiceNumber,
            vendorContact: this.newVendorContact,
            isSubscription: this.newIsSubscription,
            billingCycle: this.newIsSubscription ? this.newBillingCycle : null,
            status: 'Active'
        };

        this.api.post('licenses', payload).subscribe(() => {
            this.toast.success("License Added!");
            this.newLicenseKey = '';
            this.newInvoiceNumber = '';
            this.newLicenseCost = 0;
            this.loadLicenses();
        });
    }

    harvestLicenses() {
        if (!confirm('Run License Harvesting? This will scan the entire infrastructure for active licenses on retired hardware and return them to the available pool.')) return;

        this.api.post('licenses/reclaim', {}).subscribe((res: any) => {
            this.toast.success(res.message);
            this.loadLicenses();
        });
    }

    isExpired(date: any): boolean {
        if (!date) return false;
        const expiry = new Date(date);
        return expiry < new Date();
    }
}
