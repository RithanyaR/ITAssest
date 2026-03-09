import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TokenService } from '../../core/services/token.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, ConfirmModalComponent],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.css']
})
export class MainLayoutComponent implements OnInit {

  @ViewChild(ConfirmModalComponent) confirmModal!: ConfirmModalComponent;

  role = '';
  userName = '';
  userInitials = '';
  dashboardLink = '/dashboard';
  isLoggingOut = false;

  constructor(
    public token: TokenService,
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) { }

  ngOnInit(): void {
    this.userName = this.token.getName();
    this.role = this.token.getRole();
    this.userInitials = this.userName.substring(0, 2).toUpperCase();
    this.dashboardLink = `/${this.role.toLowerCase()}/dashboard`;
  }

  logout() {
    this.confirmModal.show();
  }

  onConfirmLogout() {
    this.isLoggingOut = true;
    this.toast.success('Logged out successfully');
    this.auth.logout();

    // Small timeout to let toast be visible/trigger
    setTimeout(() => {
      window.location.href = '/';
    }, 300);
  }
}
