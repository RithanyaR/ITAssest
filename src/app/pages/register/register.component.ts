import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
    standalone: true,
    selector: 'app-register',
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './register.component.html',
    styleUrls: ['../login/login.component.css'] // Reusing professional login styles
})
export class RegisterComponent {
    registerForm: FormGroup;
    loading = false;
    errorMessage = '';
    availableRoles: string[] = ['Admin', 'Manager', 'HR', 'Employee'];

    constructor(
        private fb: FormBuilder,
        private auth: AuthService,
        private router: Router,
        private route: ActivatedRoute,
        private toast: ToastService,
        private cdr: ChangeDetectorRef
    ) {
        this.registerForm = this.fb.group({
            fullName: ['', [Validators.required, Validators.minLength(3)]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]],
            role: ['Employee', Validators.required]
        });

        this.route.queryParams.subscribe(params => {
            const roleId = params['role']?.toLowerCase();
            if (roleId === 'hr') {
                this.availableRoles = ['Employee', 'Manager'];
                this.registerForm.patchValue({ role: 'Employee' });
            } else {
                this.availableRoles = ['Admin', 'Manager', 'HR', 'Employee'];
            }
        });
    }

    onSubmit() {
        if (this.registerForm.invalid || this.loading) {
            this.registerForm.markAllAsTouched();
            return;
        }

        this.loading = true;
        this.errorMessage = '';

        this.auth.register(this.registerForm.value).subscribe({
            next: () => {
                this.toast.success('Registration successful. Please sign in.');
                // Preserve the context on return
                const roleId = this.registerForm.value.role?.toLowerCase() === 'admin' ? 'admin' :
                    (this.registerForm.value.role?.toLowerCase() === 'hr' ? 'hr' : 'admin');
                this.router.navigate(['/login'], { queryParams: { role: roleId } });
            },
            error: (err) => {
                this.loading = false;
                this.errorMessage = err.error || 'Registration failed. Please try again.';
                this.toast.error(this.errorMessage);
                this.cdr.detectChanges();
            }
        });
    }
}
