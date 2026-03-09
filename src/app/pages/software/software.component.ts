import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { ApiService } from '../../core/services/api.service';
import { TokenService } from '../../core/services/token.service';
import { ToastService } from '../../core/services/toast.service';
import { ChangeDetectorRef } from '@angular/core';
import { ExportService } from '../../core/services/export.service';

@Component({
  standalone: true,
  selector: 'app-software',
  imports: [CommonModule, FormsModule, RouterModule, ConfirmModalComponent],
  templateUrl: './software.component.html',
  styles: [`.grid-3 { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }`]
})
export class SoftwareComponent implements OnInit {

  softwares: any[] = [];
  showAddModal = false;
  showManageModal = false;
  userRole: string = '';
  selectedSoftware: any = null;
  selectedInstallations: any[] = [];
  optimizationReports: any = null;
  isLoading = false;
  complianceRisks: any = { expiringBatches: [], lowCapacity: [] };
  licenseBatches: any[] = [];
  showBatchModal = false;
  batchModel = {
    totalLicenses: 10,
    purchaseCost: 0,
    expiryDate: '',
    invoiceNumber: '',
    licenseType: 'User'
  };

  showOtherRequestModal = false;
  showQuickInstallModal = false;
  availableAssets: any[] = [];
  selectedSoftwareForInstall: any = null;
  isInstalling = false;
  assetSearch = '';
  installedAssetIds: Set<number> = new Set();
  customSoftwareName = '';

  newSoftware = {
    softwareName: '',
    version: '',
    vendor: '',
    minCPU: '',
    minRAM_GB: 0,
    minStorage_GB: 0,
    licenseType: 'User',
    licenseKey: '',
    isProhibited: false,
    isBaseline: false,
    usageThreshold: 80,
    initialTotalSeats: 10,
    initialPurchaseCost: 0
  };

  constructor(
    private api: ApiService,
    public token: TokenService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
    private exportSvc: ExportService
  ) { }

  // License Overview Metrics
  totalPurchased = 0;
  totalAssigned = 0;
  utilizationRate = 0;

  ngOnInit(): void {
    this.userRole = this.token.getRole();
    this.loadData();
    if (this.token.isAdmin()) {
      this.loadComplianceRisks();
      // Optimization report replaced by real-time license overview
    }
  }

  calculateLicenseMetrics() {
    this.totalPurchased = 0;
    this.totalAssigned = 0;

    this.softwares.forEach(s => {
      // Exclude Freeware/Open Source/OEM from "Purchased" count logic if they are unlimited
      if (s.licenseType !== 'Freeware' && s.licenseType !== 'Open Source' && s.licenseType !== 'OEM' && !s.isBaseline) {
        this.totalPurchased += (s.totalLicenses || 0);
      }
      // Count assigned seats for all types (or just paid? User likely wants paid utilization)
      // For utilization rate, we only care about finite licenses.
      if (s.licenseType !== 'Freeware' && s.licenseType !== 'Open Source' && s.licenseType !== 'OEM' && !s.isBaseline) {
        this.totalAssigned += (s.usedLicenses || 0);
      }
    });

    this.utilizationRate = this.totalPurchased > 0 ? (this.totalAssigned / this.totalPurchased) * 100 : 0;
  }

  loadData() {
    this.isLoading = true;
    if (this.token.isEmployee()) {
      this.loadEmployeeSoftware();
    } else {
      this.loadSoftwares();
    }
  }

  loadEmployeeSoftware() {
    this.api.get(`users/${this.token.getUserId()}/resources`)
      .subscribe({
        next: (res: any) => {
          this.softwares = res.software || [];
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toast.error('Failed to load your software');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  loadOptimizationReports() {
    this.api.get('software/optimization-reports')
      .subscribe({
        next: (res: any) => {
          this.optimizationReports = res;
          this.cdr.detectChanges();
        }
      });
  }

  loadSoftwares() {
    this.api.get('software').subscribe({
      next: (res) => {
        this.softwares = res as any[];
        this.calculateLicenseMetrics();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toast.error('Failed to load software master');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  reclaimSeat(installationId: number) {
    if (!confirm('Are you sure you want to reclaim this license seat? This will uninstall the software record.')) return;

    this.api.post(`installations/uninstall/${installationId}`, {}).subscribe({
      next: () => {
        this.toast.success("License seat reclaimed successfully.");
        if (this.selectedSoftware) {
          this.manageSoftware(this.selectedSoftware); // Refresh the modal
        }
        this.loadSoftwares(); // Refresh counts
        this.loadComplianceRisks();
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.toast.error(err.error?.message || 'Error reclaiming license seat.');
        this.cdr.detectChanges();
      }
    });
  }

  @ViewChild(ConfirmModalComponent) confirmModal!: ConfirmModalComponent;
  pendingDeleteId: number | null = null;

  confirmDeleteSoftware(id: number) {
    this.pendingDeleteId = id;
    this.confirmModal.title = 'Delete Software Master';
    this.confirmModal.message = 'Are you sure you want to delete this software? This will also remove all license records.';
    this.confirmModal.btnClass = 'btn-danger';
    this.confirmModal.btnText = 'Delete Software';
    this.confirmModal.show();
  }

  onConfirmDelete() {
    if (this.pendingDeleteId) {
      this.deleteSoftware(this.pendingDeleteId);
      this.pendingDeleteId = null;
    }
  }

  deleteSoftware(id: number) {
    this.api.delete(`software/${id}`).subscribe({
      next: () => {
        this.loadSoftwares();
        this.toast.success('Software deleted successfully');
        this.loadComplianceRisks();
      },
      error: (err: any) => this.toast.error(err.error || 'Error deleting software.')
    });
  }

  loadComplianceRisks() {
    this.api.get('software/compliance-risks').subscribe((res: any) => {
      this.complianceRisks = res;
      this.cdr.detectChanges();
    });
  }

  loadLicenseBatches(softwareId: number) {
    this.api.get(`software/${softwareId}/licenses`).subscribe((res: any) => {
      this.licenseBatches = res;
      this.cdr.detectChanges();
    });
  }

  openAddBatchModal() {
    this.batchModel = {
      totalLicenses: 10,
      purchaseCost: 0,
      expiryDate: '',
      invoiceNumber: '',
      licenseType: this.selectedSoftware.licenseType || 'User'
    };
    this.showBatchModal = true;
  }

  saveLicenseBatch() {
    this.api.post(`software/${this.selectedSoftware.softwareId}/licenses`, this.batchModel).subscribe(() => {
      this.toast.success("New license batch added to pool.");
      this.showBatchModal = false;
      this.loadLicenseBatches(this.selectedSoftware.softwareId);
      this.loadSoftwares(); // Refresh main counts
      this.loadComplianceRisks();
    });
  }

  manageSoftware(software: any) {
    this.selectedSoftware = software;
    this.api.get(`installations/software/${software.softwareId}`).subscribe((res: any) => {
      this.selectedInstallations = res;
      this.loadLicenseBatches(software.softwareId);
      this.showManageModal = true;
    });
  }

  isEditMode = false;
  editingSoftwareId: number | null = null;

  editSoftware(software: any) {
    this.isEditMode = true;
    this.editingSoftwareId = software.softwareId;
    this.newSoftware = {
      ...software,
      initialTotalSeats: software.totalLicenses || 10,
      initialPurchaseCost: 0 // Reset for edits as we manage via batches
    };
    this.showAddModal = true;
  }

  cancelEdit() {
    this.isEditMode = false;
    this.editingSoftwareId = null;
    this.showAddModal = false;
    this.resetNewSoftware();
  }

  isSubmitting = false;

  enforceTextOnly(event: KeyboardEvent): void {
    if (['Backspace', 'Tab', 'Enter', 'Escape', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    if (event.ctrlKey || event.metaKey) return;

    if (!/^[a-zA-Z\s]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  preventCharacterInput(event: KeyboardEvent): void {
    const charCode = event.which ? event.which : event.keyCode;
    // Allow: Backspace, Tab, Enter, Escape, Delete, Arrows
    if ([8, 9, 13, 27, 46].indexOf(charCode) !== -1 || (charCode >= 35 && charCode <= 40)) return;
    // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    if ((event.ctrlKey || event.metaKey) && ['a', 'c', 'v', 'x'].includes(event.key.toLowerCase())) return;
    // Block non-numbers (Shift+Numbers are symbols, so block Shift too)
    if (event.shiftKey || charCode < 48 || charCode > 57) {
      if (charCode < 96 || charCode > 105) { // Allow keypad numbers
        event.preventDefault();
        // this.toast.warning('Only numbers are allowed.'); // Optional: reduce noise
      }
    }
  }

  validateSoftware(): boolean {
    if (!this.newSoftware.softwareName || !this.newSoftware.version || !this.newSoftware.vendor) {
      this.toast.warning('Software Name, Version, and Vendor are required.');
      return false;
    }
    return true;
  }

  saveSoftware() {
    if (this.isSubmitting) return;

    if (!this.validateSoftware()) return;

    this.isSubmitting = true;

    // Clear seat-related fields if free software
    if (this.newSoftware.licenseType === 'Freeware' || this.newSoftware.licenseType === 'Open Source') {
      this.newSoftware.licenseKey = '';
      this.newSoftware.usageThreshold = 100; // Always compliant
    }

    if (this.showAddModal && this.isEditMode && this.editingSoftwareId) {
      this.api.put(`software/${this.editingSoftwareId}`, this.newSoftware).subscribe({
        next: () => {
          this.toast.success('Software updated successfully');
          this.cancelEdit();
          this.loadSoftwares();
          this.isSubmitting = false;
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Error updating software');
          this.isSubmitting = false;
        }
      });
    } else {
      this.api.post('software', this.newSoftware).subscribe({
        next: () => {
          this.toast.success('Software created and registered');
          this.showAddModal = false;
          this.resetNewSoftware();
          this.loadSoftwares();
          this.isSubmitting = false;
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Error provisioning software');
          this.isSubmitting = false;
        }
      });
    }
  }

  resetNewSoftware() {
    this.newSoftware = {
      softwareName: '',
      version: '',
      vendor: '',
      minCPU: '',
      minRAM_GB: 0,
      minStorage_GB: 0,
      licenseType: 'User',
      licenseKey: '',
      isProhibited: false,
      isBaseline: false,
      usageThreshold: 80,
      initialTotalSeats: 10,
      initialPurchaseCost: 0
    };
  }

  exportToCsv() {
    this.exportSvc.exportToCsv(this.softwares, 'Software_Master_Export');
  }

  openOtherRequestModal() {
    this.customSoftwareName = '';
    this.showOtherRequestModal = true;
  }

  submitOtherRequest() {
    if (!this.customSoftwareName) return;
    this.isSubmitting = true;

    const payload = {
      customSoftwareName: this.customSoftwareName,
      description: 'Ad-hoc request for software not in catalog'
    };

    this.api.post('software-requests', payload).subscribe({
      next: () => {
        this.toast.success('Software request submitted successfully');
        this.showOtherRequestModal = false;
        this.isSubmitting = false;
        this.customSoftwareName = '';
        this.loadData();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toast.error(err.error || 'Failed to submit custom request');
        this.isSubmitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  openQuickInstallModal(software: any) {
    this.selectedSoftwareForInstall = software;
    this.isLoading = true;
    this.api.get('assets').subscribe({
      next: (res: any) => {
        // Filter for assets that are assigned or deployed (must be mapped to an employee)
        this.availableAssets = res.filter((a: any) =>
          a.status === 'Assigned' || a.status === 'Deployed');

        // Also fetch existing installations for this software to prevent duplicates
        this.api.get(`installations/software/${software.softwareId}`).subscribe({
          next: (installs: any) => {
            this.installedAssetIds = new Set((installs as any[]).map(i => i.assetId));
            this.showQuickInstallModal = true;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: () => {
            this.showQuickInstallModal = true; // Still show even if install check fails
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: () => {
        this.toast.error('Failed to load assets for installation');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  confirmQuickInstall(assetId: number) {
    if (this.isInstalling) return;
    this.isInstalling = true;

    const payload = {
      softwareId: this.selectedSoftwareForInstall.softwareId,
      assetId: assetId
    };

    this.api.post('installations', payload).subscribe({
      next: (res: any) => {
        this.toast.success(res.message || 'Software installed successfully');
        this.showQuickInstallModal = false;
        this.isInstalling = false;

        // Refresh software counts
        this.loadSoftwares();

        // Sync Governance Modal if it's open
        if (this.showManageModal && this.selectedSoftware) {
          this.manageSoftware(this.selectedSoftware);
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Installation failed');
        this.isInstalling = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredAssets() {
    if (!this.assetSearch) return this.availableAssets;
    const search = this.assetSearch.toLowerCase();
    return this.availableAssets.filter(a =>
      a.assetTag.toLowerCase().includes(search) ||
      a.assetType.toLowerCase().includes(search) ||
      (a.assignedToName && a.assignedToName.toLowerCase().includes(search)) ||
      (a.location && a.location.toLowerCase().includes(search))
    );
  }
}
