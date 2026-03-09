import { Component, OnInit, OnDestroy, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { TokenService } from '../../core/services/token.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  standalone: true,
  selector: 'app-users',
  imports: [CommonModule, FormsModule, ConfirmModalComponent],
  templateUrl: './users.component.html'
})
export class UsersComponent implements OnInit, OnDestroy {

  users: any[] = [];
  managers: any[] = [];
  departments: any[] = [];
  userRole: string = '';
  showDepartments = false;
  isLoading = false;
  viewMode: string | null = null;
  private routeSub!: Subscription;

  model = {
    fullName: '',
    email: '',
    passwordHash: '',
    role: 'Employee',
    departmentId: 0,
    managerId: null as number | null
  };

  newDept = {
    departmentName: ''
  };

  showAddModal = false;
  showExitModal = false;
  exitUserId: number | null = null;

  constructor(
    private api: ApiService,
    public token: TokenService,
    private route: ActivatedRoute,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.userRole = this.token.getRole();
    this.loadData(); // Call immediately on init
    this.routeSub = this.route.queryParamMap.subscribe(params => {
      const mode = params.get('mode');
      if (this.viewMode !== mode) {
        this.viewMode = mode;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

  loadData() {
    this.isLoading = true;
    if (this.token.isManager()) {
      this.loadMyTeam();
    } else {
      this.loadUsers();
    }
    this.loadDepartments();
    this.loadManagers();
  }

  loadMyTeam() {
    this.api.get(`users/my-team/${this.token.getUserId()}`)
      .subscribe({
        next: (res: any) => {
          this.users = res as any[];
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toast.error('Failed to load team data');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  loadManagers() {
    this.api.get('users').subscribe((res: any) => {
      this.managers = (res as any[])
        .filter((u: any) => u.role === 'Manager' || u.role === 'Admin')
        .sort((a, b) => (a.departmentName || 'General').localeCompare(b.departmentName || 'General') || a.fullName.localeCompare(b.fullName));
      this.cdr.detectChanges();
    });
  }

  loadUsers() {
    this.api.get('users')
      .subscribe({
        next: res => {
          this.users = res as any[];
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toast.error('Failed to load user directory');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  loadDepartments() {
    this.api.get('departments')
      .subscribe(res => this.departments = res as any[]);
  }

  isSubmitting = false;

  createDepartment() {
    if (!this.newDept.departmentName || this.isSubmitting) return;

    this.isSubmitting = true;
    this.api.post('departments', this.newDept).subscribe({
      next: () => {
        this.newDept.departmentName = '';
        this.loadDepartments(); // Refresh list first
        this.toast.success('Department created successfully');
        this.isSubmitting = false;
      },
      error: () => {
        this.toast.error('Error creating department');
        this.isSubmitting = false;
      }
    });
  }

  @ViewChild(ConfirmModalComponent) confirmModal!: ConfirmModalComponent;
  pendingDeleteId: number | null = null;
  pendingDeleteType: 'user' | 'department' | null = null;
  modalTitle = 'Confirm Action';
  modalMessage = 'Are you sure?';

  confirmDeleteDepartment(id: number) {
    this.pendingDeleteId = id;
    this.pendingDeleteType = 'department';
    this.modalTitle = 'Delete Department';
    this.modalMessage = 'Are you sure you want to delete this department? This action cannot be undone.';
    this.confirmModal.show();
  }

  confirmDeleteUser(id: number) {
    this.pendingDeleteId = id;
    this.pendingDeleteType = 'user';
    this.modalTitle = 'Terminate Employee';
    this.modalMessage = 'Are you sure you want to purge this employee record?';
    this.confirmModal.show();
  }

  onConfirmDelete() {
    if (!this.pendingDeleteId) return;

    if (this.pendingDeleteType === 'department') {
      this.deleteDepartment(this.pendingDeleteId);
    } else if (this.pendingDeleteType === 'user') {
      this.deleteUser(this.pendingDeleteId);
    }

    this.pendingDeleteId = null;
    this.pendingDeleteType = null;
  }

  deleteDepartment(id: number) {
    this.api.delete(`departments/${id}`).subscribe({
      next: (res: any) => {
        this.loadDepartments(); // Refresh list first
        this.toast.success(res.message || 'Department deleted successfully');
      },
      error: (err: any) => {
        if (err.status === 400) {
          this.toast.error(err.error || 'Cannot delete department with active employees');
        } else if (err.status === 404) {
          this.toast.warning('Department not found. It might have been deleted already. Refreshing list...');
          this.loadDepartments();
        } else {
          this.toast.error('An error occurred while deleting the department');
        }
      }
    });
  }

  isEditMode = false;
  editingUserId: number | null = null;

  editUser(u: any) {
    this.isEditMode = true;
    this.editingUserId = u.userId;
    this.showDepartments = false; // Ensure we are on employee tab
    this.model = {
      fullName: u.fullName,
      email: u.email,
      passwordHash: '', // Leave empty for security, only update if typed
      role: u.role,
      departmentId: u.departmentId,
      managerId: u.managerId
    };
    this.cdr.detectChanges(); // Trigger UI update to show form

    // Scroll to form with clear visual cue
    this.showDepartments = false;
    setTimeout(() => {
      this.cdr.detectChanges(); // Ensure DOM is updated before scroll/focus
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Optional: Focus on the name field for accessibility
      const nameInput = document.querySelector('input[placeholder="John Doe"]') as HTMLElement;
      if (nameInput) nameInput.focus();
    }, 100);
  }

  cancelEdit() {
    this.isEditMode = false;
    this.editingUserId = null;
    this.resetModel();
    this.cdr.detectChanges();
  }

  enforceTextOnly(event: KeyboardEvent): void {
    // Allow navigation keys and shortcuts
    if (['Backspace', 'Tab', 'Enter', 'Escape', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    if (event.ctrlKey || event.metaKey) return;

    // Whitelist: Allow only letters (A-Z, a-z) and Space
    if (!/^[a-zA-Z\s]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  resetModel() {
    this.model = {
      fullName: '',
      email: '',
      passwordHash: '',
      role: 'Employee',
      departmentId: 0,
      managerId: null
    };
  }

  // Added methods for modal control
  openAddModal() {
    this.showAddModal = true;
    this.resetModel();
    this.isEditMode = false;
    this.editingUserId = null;
  }

  closeAddModal() {
    this.showAddModal = false;
    this.resetModel();
  }

  openExitModal(userId: number) {
    this.exitUserId = userId;
    this.showExitModal = true;
  }

  closeExitModal() {
    this.showExitModal = false;
    this.exitUserId = null;
  }

  // Asset View Modal Logic
  showAssetsModal = false;
  selectedUserResources: any = null;
  selectedUserName = '';

  viewUserAssets(user: any) {
    this.isLoading = true;
    this.selectedUserName = user.fullName;
    this.api.get(`users/${user.userId}/resources`).subscribe({
      next: (res: any) => {
        this.selectedUserResources = res;
        this.showAssetsModal = true;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toast.error('Failed to load user assets');
        this.isLoading = false;
      }
    });
  }

  closeAssetsModal() {
    this.showAssetsModal = false;
    this.selectedUserResources = null;
  }

  // Department Asset View Logic
  showDeptAssetsModal = false;
  selectedDeptDetails: any = null;

  viewDepartmentAssets(deptId: number) {
    this.isLoading = true;
    this.api.get(`departments/${deptId}/details`).subscribe({
      next: (res: any) => {
        this.selectedDeptDetails = res;
        this.showDeptAssetsModal = true;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toast.error('Failed to load department details');
        this.isLoading = false;
      }
    });
  }

  closeDeptAssetsModal() {
    this.showDeptAssetsModal = false;
    this.selectedDeptDetails = null;
  }

  validateUser(): boolean {
    if (!this.model.fullName || !this.model.email || !this.model.role) {
      this.toast.warning('Full Name, Email, and System Role are required.');
      return false;
    }
    // Simple email format check
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailPattern.test(this.model.email)) {
      this.toast.warning('Please enter a valid email address.');
      return false;
    }
    return true;
  }

  createUser() {
    if (this.isSubmitting) return;

    if (!this.validateUser()) return;

    this.isSubmitting = true;

    if (this.isEditMode && this.editingUserId) {
      this.api.put(`users/${this.editingUserId}`, this.model).subscribe({
        next: () => {
          this.loadData();
          this.closeAddModal();
          this.toast.success('User updated successfully');
          this.cancelEdit();
          this.isSubmitting = false;
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Failed to update user');
          this.isSubmitting = false;
        }
      });
    } else {
      this.api.post('users', this.model).subscribe({
        next: () => {
          this.loadData();
          this.closeAddModal();
          this.toast.success('User onboarding completed');
          this.resetModel();
          this.isSubmitting = false;
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Failed to create user');
          this.isSubmitting = false;
        }
      });
    }
  }

  deleteUser(id: number) {
    this.api.delete(`users/${id}`).subscribe({
      next: (res: any) => {
        this.toast.success(res.message || 'User deleted successfully');
        this.loadUsers();
      },
      error: (err: any) => this.toast.error(err.error || 'Error deleting user')
    });
  }

  exitEmployee(userId: number) {
    if (confirm('Are you sure you want to trigger the termination flow? This will deactivate the user and reclaim all company resources.')) {
      this.api.post(`users/exit/${userId}`, {})
        .subscribe(() => {
          this.toast.info('Employee termination flow completed.');
          this.loadUsers();
        });
    }
  }
}
