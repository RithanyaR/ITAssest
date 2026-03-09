import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { TokenService } from '../../core/services/token.service';

@Component({
    selector: 'app-contracts',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './contracts.component.html',
    styleUrls: ['./contracts.component.css']
})
export class ContractsComponent implements OnInit {
    contracts: any[] = [];
    loading = true;
    showModal = false;
    isEdit = false;

    currentContract: any = {
        contractName: '',
        vendorName: '',
        contractType: 'Maintenance',
        startDate: '',
        endDate: '',
        contractValue: 0,
        terms: '',
        status: 'Active'
    };

    constructor(
        private api: ApiService,
        private toast: ToastService,
        public token: TokenService,
        private route: ActivatedRoute,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.route.paramMap.subscribe(() => {
            this.loadContracts();
            this.cdr.detectChanges();
        });
    }

    loadContracts() {
        this.loading = true;
        this.api.get('contracts').subscribe({
            next: (res: any) => {
                this.contracts = res;
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: () => {
                this.toast.error('Failed to load contracts');
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    openAddModal() {
        this.isEdit = false;
        this.currentContract = {
            contractName: '',
            vendorName: '',
            contractType: 'Maintenance',
            startDate: '',
            endDate: '',
            contractValue: 0,
            terms: '',
            status: 'Active'
        };
        this.showModal = true;
    }

    openEditModal(contract: any) {
        this.isEdit = true;
        this.currentContract = { ...contract };
        // Format dates for input[type="date"]
        if (this.currentContract.startDate) this.currentContract.startDate = this.currentContract.startDate.split('T')[0];
        if (this.currentContract.endDate) this.currentContract.endDate = this.currentContract.endDate.split('T')[0];
        this.showModal = true;
    }

    saveContract() {
        if (this.isEdit) {
            this.api.put(`contracts/${this.currentContract.contractId}`, this.currentContract).subscribe({
                next: () => {
                    this.toast.success('Contract updated successfully');
                    this.loadContracts();
                    this.showModal = false;
                },
                error: () => this.toast.error('Update failed')
            });
        } else {
            this.api.post('contracts', this.currentContract).subscribe({
                next: () => {
                    this.toast.success('Contract registered successfully');
                    this.loadContracts();
                    this.showModal = false;
                },
                error: () => this.toast.error('Registration failed')
            });
        }
    }

    deleteContract(id: number) {
        if (!confirm('Are you sure you want to delete this contract? This action cannot be undone.')) return;

        this.api.delete(`contracts/${id}`).subscribe({
            next: () => {
                this.toast.success('Contract removed');
                this.loadContracts();
            },
            error: () => this.toast.error('Delete failed')
        });
    }

    getStatusClass(status: string) {
        switch (status) {
            case 'Active': return 'bg-success-subtle text-success';
            case 'Expired': return 'bg-danger-subtle text-danger';
            case 'Renewal': return 'bg-warning-subtle text-warning';
            default: return 'bg-light text-muted';
        }
    }

    getDaysRemaining(endDate: string): number | null {
        if (!endDate) return null;
        const end = new Date(endDate);
        const today = new Date();
        const diffTime = end.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }

    getUpcomingRenewalsCount(): number {
        return this.contracts.filter(c => {
            const days = this.getDaysRemaining(c.endDate);
            return days !== null && days >= 0 && days <= 90;
        }).length;
    }

    getTotalContractValue(): number {
        return this.contracts.reduce((sum, c) => sum + (c.contractValue || 0), 0);
    }
}
