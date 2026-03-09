import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { TokenService } from '../../core/services/token.service';
import { ToastService } from '../../core/services/toast.service';
import { ChangeDetectorRef } from '@angular/core';
import { ExportService } from '../../core/services/export.service';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  standalone: true,
  selector: 'app-assets',
  imports: [CommonModule, FormsModule, RouterModule, ConfirmModalComponent],
  templateUrl: './assets.component.html',
  styles: [`
    .active-tab { border-bottom: 3px solid #0d6efd; color: #0d6efd; }
    .bg-indigo-subtle { background-color: rgba(99, 102, 241, 0.1) !important; }
    .text-indigo { color: #6366f1 !important; }
    .border-indigo-subtle { border-color: rgba(99, 102, 241, 0.2) !important; }
    .bg-purple-subtle { background-color: rgba(168, 85, 247, 0.1) !important; }
    .text-purple { color: #a855f7 !important; }
    .border-purple-subtle { border-color: rgba(168, 85, 247, 0.2) !important; }
    .bg-teal-subtle { background-color: rgba(20, 184, 166, 0.1) !important; }
    .text-teal { color: #14b8a6 !important; }
    .border-teal-subtle { border-color: rgba(20, 184, 166, 0.2) !important; }
    .x-small { font-size: 0.7rem; }
  `]
})
export class AssetsComponent implements OnInit {

  assets: any[] = [];
  users: any[] = [];
  userRole: string = '';
  isLoading = false;

  model: any = {
    // Identity
    assetTag: '',
    assetType: '',
    manufacturer: '',
    modelNumber: '',
    serialNumber: '',

    // Technical
    macAddress: '',
    cpu: '',
    raM_GB: 0,
    storagE_GB: 0,
    specifications: '',

    // Financial & Lifecycle (ManageEngine Style)
    purchaseDate: '',
    warrantyExpiry: '',
    purchasePrice: 0,
    costCenter: 'IT-DEPT-001',
    pO_Number: 'PO-2024-001',
    gL_Code: '6000-CAPEX',
    maintenanceContractId: null,

    location: '',
    departmentId: 1
  };

  activeTab = 'general'; // Tabs: general, tech, financial
  tabOrder = ['general', 'tech', 'financial'];



  isBulk = false;
  bulkQuantity = 1;
  tagPrefix = 'LAP';

  isEditMode = false;
  editingAssetId: number | null = null;

  constructor(
    private api: ApiService,
    public token: TokenService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef,
    private exportSvc: ExportService
  ) { }

  ngOnInit(): void {
    this.userRole = this.token.getRole();
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    if (this.token.isEmployee()) {
      this.loadEmployeeAssets();
    } else {
      this.loadAssets();
    }

    if (this.token.isAdmin() || this.token.isHR()) {
      this.loadUsers();
    }
  }

  loadEmployeeAssets() {
    this.api.get(`users/${this.token.getUserId()}/resources`)
      .subscribe({
        next: (res: any) => {
          this.assets = res.assets || [];
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toast.error('Failed to load your assigned assets');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  loadAssets() {
    this.api.get('assets')
      .subscribe({
        next: res => {
          let allAssets = res as any[];
          this.assets = allAssets;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toast.error('Failed to load asset repository');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  loadUsers() {
    this.api.get('users')
      .subscribe(res => this.users = res as any[]);
  }

  isSubmitting = false;

  nextTab() {
    const currentIndex = this.tabOrder.indexOf(this.activeTab);

    // Validate current tab before proceeding
    if (this.activeTab === 'general') {
      if (this.isBulk) {
        if (!this.bulkQuantity || this.bulkQuantity < 1 || !this.tagPrefix) {
          this.toast.warning('Quantity and Tag Prefix are required for bulk mode.');
          return;
        }
      } else {
        if (!this.model.assetTag) {
          this.toast.warning('Asset Tag is required for manual entry.');
          return;
        }
      }
      if (!this.model.assetType || !this.model.manufacturer) {
        this.toast.warning('Asset Type and Manufacturer are required.');
        return;
      }
    }

    if (currentIndex < this.tabOrder.length - 1) {
      this.activeTab = this.tabOrder[currentIndex + 1];
    }
  }

  prevTab() {
    const currentIndex = this.tabOrder.indexOf(this.activeTab);
    if (currentIndex > 0) {
      this.activeTab = this.tabOrder[currentIndex - 1];
    }
  }

  validateAsset(): boolean {
    if (!this.model.assetTag || !this.model.assetType || !this.model.manufacturer || !this.model.modelNumber) {
      this.toast.warning('All fields are required. Please check Asset Tag, Type, Manufacturer, and Model.');
      return false;
    }
    return true;
  }

  enforceTextOnly(event: KeyboardEvent): void {
    if (['Backspace', 'Tab', 'Enter', 'Escape', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    if (event.ctrlKey || event.metaKey) return;

    if (!/^[a-zA-Z\s]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  preventCharacterInput(event: KeyboardEvent): void {
    const charCode = event.which ? event.which : event.keyCode;
    if ([8, 9, 13, 27, 46].indexOf(charCode) !== -1 || (charCode >= 35 && charCode <= 40)) return;
    if ((event.ctrlKey || event.metaKey) && ['a', 'c', 'v', 'x'].includes(event.key.toLowerCase())) return;
    if (event.shiftKey || charCode < 48 || charCode > 57) {
      if (charCode < 96 || charCode > 105) event.preventDefault();
    }
  }

  createAsset() {
    if (this.isSubmitting) return;

    if (this.isBulk) {
      this.createBulkAssets();
      return;
    }

    if (!this.validateAsset()) return;

    this.isSubmitting = true;

    if (this.isEditMode && this.editingAssetId) {
      this.api.put(`assets/${this.editingAssetId}`, this.model).subscribe({
        next: () => {
          this.toast.success('Asset updated successfully');
          this.cancelEdit();
          this.loadAssets();
          this.isSubmitting = false;
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Failed to update asset');
          this.isSubmitting = false;
        }
      });
    } else {
      this.api.post('assets', this.model).subscribe({
        next: () => {
          this.toast.success('Asset created and registered successfully');
          this.resetModel();
          this.loadAssets();
          this.isSubmitting = false;
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Failed to create asset');
          this.isSubmitting = false;
        }
      });
    }
  }

  editAsset(asset: any) {
    this.isEditMode = true;
    this.editingAssetId = asset.assetId;
    this.model = { ...asset };
    // Scroll to form with delay for rendering
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const input = document.getElementById('assetTagInput');
      if (input) input.focus();
    }, 100);
  }

  cancelEdit() {
    this.isEditMode = false;
    this.editingAssetId = null;
    this.resetModel();
  }

  @ViewChild(ConfirmModalComponent) confirmModal!: ConfirmModalComponent;
  pendingDeleteId: number | null = null;

  confirmDeleteAsset(id: number) {
    this.pendingDeleteId = id;
    this.confirmModal.title = 'Retire/Delete Asset';
    this.confirmModal.message = 'Are you sure you want to PERMANENTLY REMOVE this asset? This action cannot be undone.';
    this.confirmModal.btnClass = 'btn-danger';
    this.confirmModal.btnText = 'Permanently Delete';
    this.confirmModal.show();
  }

  onConfirmDelete() {
    if (this.pendingDeleteId) {
      this.deleteAsset(this.pendingDeleteId);
      this.pendingDeleteId = null;
    }
  }

  deleteAsset(id: number) {
    this.api.delete(`assets/${id}`).subscribe({
      next: () => {
        this.loadAssets();
        this.toast.success('Asset record deleted successfully');
      },
      error: (err: any) => this.toast.error(err.error || 'Error deleting asset')
    });
  }

  createBulkAssets() {
    if (!this.model.assetType || !this.model.manufacturer || !this.model.modelNumber || !this.tagPrefix) {
      this.toast.warning('For bulk creation: Type, Manufacturer, Model, and Prefix are required.');
      return;
    }

    this.isSubmitting = true;
    const payload = {
      assetTemplate: this.model,
      quantity: this.bulkQuantity,
      tagPrefix: this.tagPrefix
    };
    this.api.post('assets/bulk', payload)
      .subscribe({
        next: (res: any) => {
          this.toast.success(res.message);
          this.resetModel();
          this.loadAssets();
          this.isBulk = false;
          this.isSubmitting = false;
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Bulk creation failed');
          this.isSubmitting = false;
        }
      });
  }

  resetModel() {
    this.model = {
      assetTag: '',
      assetType: '',
      manufacturer: '',
      modelNumber: '',
      serialNumber: '',
      macAddress: '',
      cpu: '',
      raM_GB: 0,
      storagE_GB: 0,
      specifications: '',
      purchaseDate: '',
      warrantyExpiry: '',
      purchasePrice: 0,
      costCenter: 'IT-DEPT-001',
      pO_Number: 'PO-2024-001',
      gL_Code: '6000-CAPEX',
      location: '',
      departmentId: 1
    };
  }

  // Methods to be removed:
  // viewQuickDetails(id: number) {
  //   this.api.get(`assets/${id}/hierarchy`).subscribe((res: any) => {
  //     this.selectedAssetHierarchy = res;
  //     this.showSidePanel = true;
  //   });
  // }

  // closeSidePanel() {
  //   this.showSidePanel = false;
  //   this.selectedAssetHierarchy = null;
  // }

  // Assignment Modal State
  showAssignModal = false;
  focusedAsset: any = null;
  assignUserId: number = 0;
  selectedUserAssets: any[] = [];
  isLoadingUserAssets = false;

  openAssignModal(asset: any) {
    this.focusedAsset = asset;
    this.assignUserId = 0;
    this.selectedUserAssets = [];
    this.showAssignModal = true;
  }

  closeAssignModal() {
    this.showAssignModal = false;
    this.focusedAsset = null;
    this.assignUserId = 0;
    this.selectedUserAssets = [];
  }

  onUserSelect() {
    if (!this.assignUserId || this.assignUserId == 0) {
      this.selectedUserAssets = [];
      return;
    }

    this.isLoadingUserAssets = true;
    this.api.get(`users/${this.assignUserId}/resources`).subscribe({
      next: (res: any) => {
        this.selectedUserAssets = res.assets || [];
        this.isLoadingUserAssets = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.selectedUserAssets = [];
        this.isLoadingUserAssets = false;
        this.cdr.detectChanges();
      }
    });
  }

  confirmAssignment() {
    if (!this.focusedAsset || !this.assignUserId) {
      this.toast.warning('Please select a user to assign.');
      return;
    }

    const assetId = this.focusedAsset.assetId;
    const userId = this.assignUserId;

    this.api.post(`assets/assign/${assetId}/user/${userId}`, {})
      .subscribe({
        next: () => {
          this.closeAssignModal(); // Close first for "real-time" feel
          this.loadAssets(); // Refresh background data
          this.toast.success(`Asset successfully assigned.`);
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Assignment failed');
        }
      });
  }

  unassign(assetId: number) {
    this.api.post(`assets/unassign/${assetId}`, {})
      .subscribe(() => {
        this.toast.info('Asset unassigned/released');
        this.loadAssets();
      });
  }

  // Action Menu State
  activeMenuId: number | null = null;
  toggleMenu(id: number) {
    if (this.activeMenuId === id) this.activeMenuId = null;
    else this.activeMenuId = id;
  }
  closeMenu() {
    this.activeMenuId = null;
  }

  updateAssetStatus(asset: any, newStatus: string) {
    let note = '';

    // Prompt for reason/note based on status
    if (newStatus === 'In Repair') {
      note = prompt('Enter repair ticket number or reason:', '') || '';
      if (!note) return; // Cancelled
    } else if (newStatus === 'Lost' || newStatus === 'Stolen') {
      note = prompt('Enter incident report details:', '') || '';
      if (!note) return;
    } else if (newStatus === 'Retired') {
      if (!confirm('Are you sure you want to RETIRE this asset? This will release all software licenses and unassign the user.')) return;
      note = prompt('Enter retirement reason (e.g., EOL, Broken):', 'End of Life') || 'End of Life';
    } else if (newStatus === 'Available') {
      // Reactivating an asset
      note = 'Marked as Available manually';
    }

    const payload = { status: newStatus, note: note };
    this.api.post(`assets/${asset.assetId}/status`, payload).subscribe({
      next: (res: any) => {
        this.toast.success(`Asset status updated to ${newStatus}`);
        this.loadAssets();
      },
      error: (err: any) => {
        this.toast.error(err.error?.message || 'Failed to update status');
      }
    });
  }
  // Software List Modal
  showSoftwareModal = false;
  selectedAssetForSoftware: any = null;
  installedSoftware: any[] = [];

  viewSoftware(asset: any) {
    this.closeMenu();
    this.selectedAssetForSoftware = asset;
    this.api.get(`installations/asset/${asset.assetId}`).subscribe({
      next: (res: any) => {
        this.installedSoftware = res;
        this.showSoftwareModal = true;
        setTimeout(() => this.cdr.detectChanges(), 0);
      },
      error: (err) => {
        this.toast.error('Could not fetch software list.');
        this.showSoftwareModal = false;
        setTimeout(() => this.cdr.detectChanges(), 0);
      }
    });
  }

  closeSoftwareModal() {
    this.showSoftwareModal = false;
    this.selectedAssetForSoftware = null;
    this.installedSoftware = [];
    this.cdr.detectChanges();
  }

  getTotalSoftwareCost(): number {
    return this.installedSoftware.reduce((acc, sw) => acc + (sw.purchaseCost || 0), 0);
  }

  exportToCsv() {
    this.exportSvc.exportToCsv(this.assets, 'Asset_Master_Export');
  }

  // Asset Details Modal for Employees
  showDetailModal = false;
  selectedAsset: any = null;

  openDetailModal(asset: any) {
    this.selectedAsset = asset;
    this.showDetailModal = true;
  }

  closeDetailModal() {
    this.showDetailModal = false;
    this.selectedAsset = null;
  }
}
