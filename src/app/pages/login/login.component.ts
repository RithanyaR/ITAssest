import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { TokenService } from '../../core/services/token.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  loading = false;
  errorMessage = '';
  selectedRoleDisplay = 'Professional';

  private roleLabels: { [key: string]: string } = {
    'admin': 'System Admin',
    'hr': 'HR Specialist',
    'manager': 'Manager',
    'employee': 'Employee'
  };

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private token: TokenService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  ngOnInit(): void {
    // Professional Pattern: Reactive Param Subscription to survive redirects
    this.route.queryParamMap.subscribe(params => {
      const roleId = params.get('role');

      if (!roleId) {
        // Only redirect if absolutely lost (no param AND no session)
        if (!this.auth.isLoggedIn()) {
          this.toast.info('Please select a workspace first');
          this.router.navigate(['/']);
        }
        return;
      }

      this.selectedRoleDisplay = this.roleLabels[roleId.toLowerCase()] || 'Professional';

      // Auto-redirect if session already matches workspace
      if (this.auth.isLoggedIn()) {
        const user = this.token.getUser();
        if (user && user.role.toLowerCase() === roleId.toLowerCase()) {
          this.router.navigate([`/${user.role.toLowerCase()}/dashboard`]);
        }
      }
    });
  }

  login() {
    if (this.loginForm.invalid || this.loading) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.auth.login(this.loginForm.value)
      .subscribe({
        next: (res) => {
          // Re-extract role from token storage to ensure source-of-truth consistency
          const role = this.token.getRole() || (res.role || res.Role || 'employee');
          const rolePath = role.toLowerCase();

          console.log('LoginComponent: Navigation Initiated to:', `/${rolePath}/dashboard`);
          this.router.navigate([`/${rolePath}/dashboard`]).then(success => {
            this.loading = false;
            if (!success) {
              console.error('Navigation to dashboard failed. Check guards.');
              this.errorMessage = "Access restricted. Check your role permissions.";
            }
            this.cdr.detectChanges();
          });
        },
        error: (err) => {
          this.loading = false;
          if (err.status === 401) {
            this.errorMessage = "Incorrect email or password";
          } else if (err.status === 0) {
            this.errorMessage = "Unable to connect to the server.";
          } else {
            this.errorMessage = "An unexpected error occurred.";
          }
          this.toast.error(this.errorMessage);
          this.cdr.detectChanges();
        }
      });
  }

  onInputChange() {
    if (this.errorMessage) {
      this.errorMessage = '';
      this.cdr.detectChanges();
    }
  }
}
