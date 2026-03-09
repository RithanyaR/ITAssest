import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { TokenService } from '../../../core/services/token.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
    standalone: true,
    selector: 'app-software-installation',
    imports: [CommonModule, FormsModule],
    templateUrl: './software-installation.component.html'
})
export class SoftwareInstallationComponent implements OnInit {

    softwares: any[] = [];
    assets: any[] = [];
    users: any[] = [];
    installations: any[] = [];
    pendingRequests: any[] = [];

    selectedSoftwareId: any = "";
    selectedAssetId: any = "";
    compatibilityStatus: string = "";
    loading: boolean = false;

    // Approve & Install Workflow State
    showApproveModal = false;
    selectedRequest: any = null;
    targetAssets: any[] = [];
    approvalNote: string = "";

    constructor(private api: ApiService, public token: TokenService, private toast: ToastService, private cdr: ChangeDetectorRef) { }

    ngOnInit(): void {
        this.loadSoftwares();
        this.loadAssets();
        this.loadUsers();
        if (this.token.isAdmin()) {
            this.loadPendingRequests();
            this.loadInstallations(); // Load global list by default
        }
    }

    loadPendingRequests() {
        this.api.get('installations/pending-requests').subscribe((res: any) => {
            this.pendingRequests = res as any[];
            this.cdr.detectChanges();
        });
    }

    // Opens the Approve & Install Modal
    openApproveModal(req: any) {
        this.selectedRequest = req;
        this.selectedSoftwareId = this.getSoftwareIdByName(req.softwareName);

        // Filter assets: show all "Available" assets + those assigned to this specific user
        this.targetAssets = this.assets.filter(a =>
            a.status === 'Available' ||
            a.assignedToUserId === req.userId ||
            (a.assignedToName && a.assignedToName === req.fullName)
        );

        // SMART SELECTION: Prioritize assets explicitly assigned to the requester.
        // If the user has assigned assets, default to the first one (usually their primary device).
        const userAssets = this.assets.filter(a => a.assignedToUserId == req.userId);

        if (userAssets.length > 0) {
            this.selectedAssetId = userAssets[0].assetId;
        } else if (req.suggestedAssetId) {
            this.selectedAssetId = req.suggestedAssetId;
        } else {
            this.selectedAssetId = "";
        }

        this.checkCompatibility(); // Immediate check after auto-selection
        this.showApproveModal = true;
    }

    confirmApproveInstall() {
        if (!this.selectedAssetId) {
            this.toast.warning("Please select a target asset.");
            return;
        }

        // 1. Install Software
        const installPayload = {
            softwareId: this.getSoftwareIdByName(this.selectedRequest.softwareName),
            assetId: this.selectedAssetId,
            installedBy: this.token.getUserId()
        };

        if (!installPayload.softwareId) {
            this.toast.error("Error: Could not match software name to ID. Please install manually.");
            return;
        }

        this.loading = true;
        this.api.post('installations', installPayload).subscribe({
            next: (res: any) => {
                // 2. Update Request Status to Approved
                this.updateRequestStatus(this.selectedRequest.requestId, 'Approved', 'Auto-approved and installed via Console');
                this.showApproveModal = false;
                this.selectedRequest = null;
                this.toast.success(res.message || "Success! Software installed and request approved.");
                this.loadInstallations(); // Refresh list if viewing that software
                this.loading = false;
            },
            error: (err: any) => {
                this.loading = false;
                this.toast.error("Installation Failed: " + (err.error?.message || err.message));
            }
        });
    }

    getSoftwareIdByName(name: string): number {
        const sw = this.softwares.find(s => s.softwareName === name);
        return sw ? sw.softwareId : 0;
    }

    updateRequestStatus(requestId: number, status: string, note: string = '') {
        this.api.post(`installations/request/${requestId}/status`, { status: status, note: note })
            .subscribe(() => {
                this.loadPendingRequests();
                if (!this.showApproveModal) this.toast.info(`Request ${status}`);
            });
    }

    acknowledgeRequest(requestId: number) {
        this.loading = true;
        this.api.put(`software-requests/${requestId}/acknowledge`, {}).subscribe({
            next: (res: any) => {
                this.toast.success(res.message || "Request acknowledged and software provisioned!");
                this.loadPendingRequests();
                this.loading = false;
            },
            error: (err: any) => {
                this.loading = false;
                this.toast.error("Acknowledgment Failed: " + (err.error?.message || err.error || err.message));
            }
        });
    }

    onSelectionChange() {
        this.checkCompatibility();
        if (this.selectedSoftwareId && !this.token.isEmployee()) {
            this.loadInstallations();
        }
    }

    checkCompatibility() {
        if (!this.selectedSoftwareId || !this.selectedAssetId) {
            this.compatibilityStatus = "";
            return;
        }

        const software = this.softwares.find(s => s.softwareId == this.selectedSoftwareId);
        const asset = this.assets.find(a => a.assetId == this.selectedAssetId);

        // Handling for the modal case where selectedSoftwareId might not be set
        if (!software && this.selectedRequest) {
            const swName = this.selectedRequest.softwareName;
            const sw = this.softwares.find(s => s.softwareName === swName);
            if (sw && asset) this.validateSpecs(sw, asset);
            return;
        }

        if (!software || !asset) return;
        this.validateSpecs(software, asset);
    }

    validateSpecs(software: any, asset: any) {
        let issues = [];
        if (software.minRAM_GB && asset.raM_GB && asset.raM_GB < software.minRAM_GB) {
            issues.push(`Insufficient RAM (${asset.raM_GB}GB / ${software.minRAM_GB}GB required)`);
        }
        if (software.minStorage_GB && asset.storagE_GB && asset.storagE_GB < software.minStorage_GB) {
            issues.push(`Insufficient Storage (${asset.storagE_GB}GB / ${software.minStorage_GB}GB required)`);
        }

        if (issues.length > 0) {
            this.compatibilityStatus = "❌ Incompatible: " + issues.join(", ");
        } else {
            this.compatibilityStatus = "✅ Specs Compatible";
        }
    }

    loadSoftwares() {
        this.api.get('software').subscribe((res: any) => {
            this.softwares = res as any[];
            this.cdr.detectChanges();
        });
    }

    filteredAssets: any[] = [];

    loadAssets() {
        this.api.get('assets').subscribe((res: any) => {
            this.assets = res as any[];
            this.filteredAssets = [...this.assets]; // Initialize with all
            this.cdr.detectChanges();
        });
    }

    loadUsers() {
        if (!this.token.isAdmin()) return;
        this.api.get('users').subscribe((res: any) => {
            this.users = res as any[];
            this.cdr.detectChanges();
        });
    }

    onUserChange(userId: any) {
        if (!userId) {
            // Reset to show all assets if no user selected
            this.filteredAssets = [...this.assets];
            return;
        }

        // STRICT FILTER: Show ONLY assets assigned to this user.
        // User requested "one employee mapped with the one hardware" - removing 'Available' pool to prevent confusion.
        this.filteredAssets = this.assets.filter(a => a.assignedToUserId == userId);

        // Auto-select if they have exactly one assigned device
        const userAsset = this.assets.find(a => a.assignedToUserId == userId);
        if (userAsset) {
            this.selectedAssetId = userAsset.assetId;
            this.onSelectionChange();
        } else {
            this.selectedAssetId = "";
        }
    }

    loadInstallations() {
        if (!this.selectedSoftwareId && this.token.isAdmin()) {
            this.api.get('installations/all-active').subscribe((res: any) => {
                this.installations = res as any[];
                this.cdr.detectChanges();
            });
            return;
        }

        if (!this.selectedSoftwareId) {
            this.installations = [];
            return;
        }

        this.api.get(`installations/software/${this.selectedSoftwareId}`)
            .subscribe((res: any) => {
                this.installations = res as any[];
                this.cdr.detectChanges();
            });
    }

    install() {
        if (!this.selectedSoftwareId || !this.selectedAssetId) {
            this.toast.warning("Please select both software and asset.");
            return;
        }

        const payload = {
            softwareId: this.selectedSoftwareId,
            assetId: this.selectedAssetId,
            installedBy: this.token.getUserId()
        };

        this.loading = true;
        this.api.post('installations', payload)
            .subscribe({
                next: (res: any) => {
                    this.toast.success(res.message || 'Software installed successfully');
                    this.loadInstallations();
                    this.loading = false;
                },
                error: (err: any) => {
                    this.loading = false;
                    const msg = err.error?.message || err.error || err.message || "Unknown error";
                    this.toast.error("Failed to install: " + msg);
                }
            });
    }

    // Request Flow
    requestNote: string = "";

    request() {
        if (!this.selectedSoftwareId) {
            this.toast.warning("Please select a software to request.");
            return;
        }

        if (!this.requestNote || this.requestNote.trim().length < 5) {
            this.toast.warning("Please provide a business justification (at least 5 characters).");
            return;
        }

        const payload = {
            description: this.requestNote
        };

        this.loading = true;
        this.api.post(`installations/request/${this.selectedSoftwareId}`, payload)
            .subscribe({
                next: (res: any) => {
                    this.toast.success(res.message || "Request submitted successfully.");
                    this.requestNote = "";
                    this.loading = false;
                    if (this.token.isAdmin()) this.loadPendingRequests();
                },
                error: (err: any) => {
                    this.loading = false;
                    this.toast.error("Request Failed: " + (err.error?.message || err.message));
                }
            });
    }

    uninstall(installationId: number) {
        if (!confirm("Are you sure? This will release the license.")) return;

        this.api.post(`installations/uninstall/${installationId}`, {})
            .subscribe(() => {
                this.loadInstallations();
            });
    }
    getAssetLabel(assetId: any): string {
        const asset = this.assets.find(a => a.assetId == assetId);
        if (!asset) return 'Unknown Asset';
        return `${asset.assetTag} - ${asset.manufacturer} ${asset.modelNumber}`;
    }
}
