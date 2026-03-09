import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { TokenService } from '../../core/services/token.service';

@Component({
  standalone: true,
  selector: 'app-reports',
  imports: [CommonModule],
  templateUrl: './reports.component.html'
})
export class ReportsComponent implements OnInit {

  licenseUtilization: any[] = [];
  nonCompliant: any[] = [];
  departmentAssets: any[] = [];
  departmentSpend: any[] = [];
  fiscalAnalytics: any = { costCenterData: [], forecast: [] };

  constructor(private api: ApiService, public token: TokenService) { }

  ngOnInit(): void {
    if (this.token.isAdmin()) {
      this.loadLicenseUtilization();
      this.loadNonCompliant();
      this.loadSpendByDepartment();
      this.loadFiscalAnalytics();
    }
    if (this.token.isAdmin() || this.token.isManager()) {
      this.loadDepartmentAssets();
    }
  }

  loadSpendByDepartment() {
    this.api.get('software/spend-by-department')
      .subscribe(res => this.departmentSpend = res as any[]);
  }

  loadLicenseUtilization() {
    this.api.get('dashboard/license-utilization')
      .subscribe(res => this.licenseUtilization = res as any[]);
  }

  loadNonCompliant() {
    this.api.get('dashboard/non-compliant')
      .subscribe(res => this.nonCompliant = res as any[]);
  }

  loadDepartmentAssets() {
    this.api.get('dashboard/department-assets')
      .subscribe(res => this.departmentAssets = res as any[]);
  }

  loadFiscalAnalytics() {
    this.api.get('dashboard/advanced-fiscal')
      .subscribe(res => this.fiscalAnalytics = res);
  }
}
