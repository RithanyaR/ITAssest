import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AssetsComponent } from './pages/assets/assets.component';
import { SoftwareComponent } from './pages/software/software.component';
import { UsersComponent } from './pages/users/users.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { LoginComponent } from './pages/login/login.component';
import { LandingComponent } from './pages/landing/landing.component';
import { RegisterComponent } from './pages/register/register.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { SoftwareLicenseComponent } from './pages/software/software-license/software-license.component';
import { SoftwareInstallationComponent } from './pages/software/software-installation/software-installation.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { wildcardRedirectGuard } from './core/guards/wildcard.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent, pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Protected Routes wrapped in Main Layout
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'admin/dashboard',
        loadComponent: () => import('./pages/dashboard/manage-engine-dashboard.component').then(c => c.ManageEngineDashboardComponent),
        canActivate: [roleGuard(['admin'])]
      },
      {
        path: 'hr/dashboard',
        loadComponent: () => import('./pages/dashboard/manage-engine-dashboard.component').then(c => c.ManageEngineDashboardComponent),
        canActivate: [roleGuard(['hr'])]
      },
      {
        path: 'manager/dashboard',
        loadComponent: () => import('./pages/dashboard/manage-engine-dashboard.component').then(c => c.ManageEngineDashboardComponent),
        canActivate: [roleGuard(['manager'])]
      },
      {
        path: 'employee/dashboard',
        loadComponent: () => import('./pages/dashboard/manage-engine-dashboard.component').then(c => c.ManageEngineDashboardComponent),
        canActivate: [roleGuard(['employee'])]
      },

      // General Routes for all roles (UI adapts automatically)
      {
        path: 'assets',
        component: AssetsComponent,
        canActivate: [roleGuard(['admin', 'hr', 'manager', 'employee'])]
      },
      {
        path: 'software',
        component: SoftwareComponent,
        canActivate: [roleGuard(['admin', 'manager', 'employee', 'hr'])]
      },
      {
        path: 'users',
        component: UsersComponent,
        canActivate: [roleGuard(['admin', 'hr', 'manager'])]
      },

      // Admin & HR Specifics
      {
        path: 'software/licenses',
        component: SoftwareLicenseComponent,
        canActivate: [roleGuard(['admin', 'manager'])]
      },
      {
        path: 'software/installations',
        component: SoftwareInstallationComponent,
        canActivate: [roleGuard(['admin', 'employee'])]
      },
      {
        path: 'reports',
        component: ReportsComponent,
        canActivate: [roleGuard(['admin', 'manager'])]
      },
      {
        path: 'audit',
        loadComponent: () => import('./pages/audit/audit-log.component').then(c => c.AuditLogComponent),
        canActivate: [roleGuard(['admin'])]
      },
      {
        path: 'reports/compliance',
        loadComponent: () => import('./pages/reports/compliance-report/compliance-report.component').then(c => c.ComplianceReportComponent),
        canActivate: [roleGuard(['admin', 'manager'])]
      },
      {
        path: 'contracts',
        loadComponent: () => import('./pages/contracts/contracts.component').then(c => c.ContractsComponent),
        canActivate: [roleGuard(['admin'])]
      },
      {
        path: 'software-audit',
        loadComponent: () => import('./pages/audit/audit.component').then(c => c.AuditComponent),
        canActivate: [roleGuard(['admin', 'manager'])]
      },

      {
        path: 'analytics',
        loadComponent: () => import('./pages/reports/enterprise-analytics.component').then(c => c.EnterpriseAnalyticsComponent),
        canActivate: [roleGuard(['admin', 'manager'])]
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  { path: '**', component: LoginComponent, canActivate: [wildcardRedirectGuard] }
];
