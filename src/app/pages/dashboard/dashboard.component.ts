import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { TokenService } from '../../core/services/token.service';

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  role = '';

  // Admin stats
  totalAssets = 0;
  assignedAssets = 0;
  availableAssets = 0;
  licensesUsed = 0;
  totalLicenses = 0;

  // Employee Data
  userInfo: any = null;
  myAssets: any[] = [];
  mySoftware: any[] = [];
  myRequests: any[] = [];

  constructor(
    private api: ApiService,
    public token: TokenService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.role = this.token.getRole().toLowerCase();

    if (this.role === 'admin') {
      this.loadAdminDashboard();
    } else if (this.role === 'employee') {
      this.loadEmployeeDashboard();
    } else if (this.role === 'hr') {
      this.loadHRDashboard();
    }
  }

  recentLogs: any[] = [];

  loadAdminDashboard() {
    this.api.getDashboardData('admin').subscribe((res: any) => {
      this.totalAssets = res.totalAssets;
      this.assignedAssets = res.assignedAssets;
      this.availableAssets = res.availableAssets;
      this.licensesUsed = res.licensesUsed || 0;
      this.totalLicenses = res.totalLicenses || 0;
    });

    // Fetch recent activity
    this.api.get('audit').subscribe((res: any) => {
      this.recentLogs = res.slice(0, 5); // Top 5
    });
  }

  loadEmployeeDashboard() {
    this.api.getDashboardData('employee').subscribe((res: any) => {
      this.userInfo = res.profile;
      this.myAssets = res.assets;
      this.mySoftware = res.software;
      this.myRequests = res.requests;
    });
  }

  // HR Data
  totalEmployees = 0;
  newJoiners: any[] = [];
  deptSummary: any[] = [];

  loadHRDashboard() {
    // parallel fetch for efficiency
    this.api.get('users').subscribe((res: any) => {
      const allUsers = res as any[];
      this.totalEmployees = allUsers.length;
      // Mock "New Joiners" as the last 5 users for now, or filtered by ID desc
      this.newJoiners = allUsers.sort((a, b) => b.userId - a.userId).slice(0, 5);

      // Calculate HR Lists
      const now = new Date();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(now.getDate() - 30);

      this.pendingOnboarding = allUsers.filter(u => {
        const joinDate = u.createdAt ? new Date(u.createdAt) : new Date();
        const hasAssets = u.assets && u.assets.length > 0;
        return joinDate > thirtyDaysAgo && !hasAssets && u.role !== 'Admin';
        // Logic: New within 30 days, no computers assigned, not an Admin
      });

      this.assetRecovery = allUsers.filter(u => {
        const hasAssets = u.assets && u.assets.length > 0;
        // Logic: Inactive (Exited) but still holding assets
        return u.isActive === false && hasAssets;
      });


      // Dept Summary
      const depts: any = {};
      allUsers.forEach(u => {
        const d = u.departmentName || 'Unassigned';
        depts[d] = (depts[d] || 0) + 1;
      });
      this.deptSummary = Object.keys(depts).map(key => ({ name: key, count: depts[key] }));
    });

    this.api.get('assets').subscribe((res: any) => {
      const assets = res as any[];
      this.availableAssets = assets.filter(a => a.status === 'Available').length;
    });
  }

  pendingOnboarding: any[] = [];
  assetRecovery: any[] = [];

  go(path: string) {
    this.router.navigate([path]);
  }
}
