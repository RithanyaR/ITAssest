import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TokenService } from '../../core/services/token.service';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-manage-engine-dashboard',
    imports: [CommonModule, RouterModule, FormsModule],
    template: `
    <div class="container-fluid mt-4 animate-fade-in">
      <!-- Role Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 class="fw-bold text-dark mb-1">Welcome, {{ token.getName() }}</h2>
          <p class="text-muted"><i class="bi bi-shield-lock me-2"></i>Workspace: {{ token.getRole() }} Profile</p>
        </div>
        <div class="text-end">
           <button class="btn btn-sm btn-outline-secondary me-2" (click)="loadData()">
             <i class="bi bi-arrow-clockwise"></i> Refresh
           </button>
           <div class="badge bg-primary px-3 py-2 rounded-pill">ManageEngine AssetExplorer View</div>
        </div>
      </div>

      <!-- DEBUG / FALLBACK: If no role matches -->
      <div *ngIf="!token.isAdmin() && !token.isManager() && !token.isHR() && !token.isEmployee()" class="alert alert-warning shadow-sm">
        <h5 class="fw-bold"><i class="bi bi-exclamation-triangle me-2"></i>Access Problem</h5>
        <p class="mb-0">Your current role <strong>'{{ token.getRole() }}'</strong> is not recognized by the dashboard policy. Please contact IT support.</p>
      </div>

      <!-- ENTERPRISE ACTION CENTER (ADMIN/MANAGER ONLY) -->
      <div *ngIf="(token.isAdmin() || token.isManager()) && enterpriseAlerts.length > 0" class="mb-4">
          <div class="card border-0 shadow-sm bg-dark text-white overflow-hidden rounded-4">
              <div class="card-header bg-transparent border-0 pt-3 px-4 d-flex justify-content-between align-items-center">
                  <h6 class="fw-bold m-0 text-white uppercase" style="letter-spacing: 1px;">
                      <i class="bi bi-megaphone-fill me-2 text-warning"></i> Enterprise Action Center
                  </h6>
                  <span class="badge bg-danger rounded-pill px-3">{{ enterpriseAlerts.length }} Tasks</span>
              </div>
              <div class="card-body p-4 pt-2">
                  <div class="row g-3">
                      <div *ngFor="let alert of enterpriseAlerts | slice:0:3" class="col-md-4">
                          <div class="p-3 bg-white bg-opacity-10 rounded-4 border border-white border-opacity-10 h-100 dash-card hover-card-dark">
                              <div class="d-flex justify-content-between align-items-center mb-2">
                                  <span class="x-small fw-bold text-uppercase" [ngClass]="{
                                      'text-danger': alert.severity === 'Critical' || alert.severity === 'Danger',
                                      'text-warning': alert.severity === 'High',
                                      'text-info': alert.severity === 'Medium'
                                  }">{{ alert.type }}</span>
                                  <i class="bi bi-circle-fill x-small" [ngClass]="{
                                      'text-danger': alert.severity === 'Critical' || alert.severity === 'Danger',
                                      'text-warning': alert.severity === 'High',
                                      'text-info': alert.severity === 'Medium'
                                  }"></i>
                              </div>
                              <p class="small text-white mb-2 opacity-90">{{ alert.message }}</p>
                              <button *ngIf="alert.targetLink" (click)="navigateTo(alert.targetLink)" class="btn btn-xs btn-outline-light rounded-pill px-3 x-small fw-bold border-opacity-25">RESOLVE NOW</button>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </div>


      <!-- ADMIN VIEW: GLOBAL GOVERNANCE -->
      <div *ngIf="token.isAdmin()" class="mb-5">
        <!-- GOVERNANCE INTEL SCORE -->
        <div class="card border-0 shadow-sm mb-4 bg-white overflow-hidden">
            <div class="row g-0 align-items-center">
                <div class="col-md-9 p-4">
                    <div class="d-flex align-items-center gap-3 mb-2">
                        <div class="badge bg-soft-primary text-primary px-3 py-2 rounded-pill border">Executive Summary</div>
                        <span class="x-small text-muted text-uppercase fw-bold" style="letter-spacing: 1px;">Global Resilience Rating</span>
                    </div>
                    <h3 class="fw-bold text-dark mb-3">Enterprise Governance Intelligence</h3>
                    <p class="text-muted small mb-0">
                        Your current infrastructure stability is based on compliance density, license headroom, and hardware warranty health.
                        <span class="fw-bold text-primary">Target: 95% for peak audit readiness.</span>
                    </p>
                </div>
                <div class="col-md-3 p-4 text-center border-start bg-light-subtle">
                    <div class="score-container position-relative d-inline-block">
                        <svg viewBox="0 0 36 36" class="circular-chart" style="width: 100px; height: 100px;">
                            <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#eee" stroke-width="2.5" />
                            <path class="circle" [attr.stroke]="getScoreColor()" [attr.stroke-dasharray]="getGovernanceScore() + ', 100'" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke-width="2.5" stroke-linecap="round" transition="stroke-dasharray 0.5s ease" />
                            <text x="18" y="20.35" class="percentage" [attr.fill]="getScoreColor()" font-family="Outfit, sans-serif" font-weight="bold" font-size="8" text-anchor="middle">{{ getGovernanceScore() }}%</text>
                        </svg>
                        <div class="mt-2 small fw-bold text-uppercase" [style.color]="getScoreColor()">{{ getGovernanceScore() > 80 ? 'Optimal' : (getGovernanceScore() > 50 ? 'Warning' : 'Critical') }}</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- COMPLIANCE RADAR & RISK DETECTION: ADMIN ONLY - NOW PRIMARY -->
        <div class="row g-4 mb-4">
            <div class="col-12">
                <div class="card border-0 shadow-sm p-4 bg-white border-top border-4 border-warning">
                    <div class="d-flex align-items-center gap-2 mb-3">
                        <div class="p-2 bg-soft-danger rounded text-danger"><i class="bi bi-radar"></i></div>
                        <h5 class="fw-bold m-0 text-dark">Administrative Software Risk Radar</h5>
                    </div>
                    <div class="row g-4">
                        <div class="col-md-6">
                            <div class="p-4 border border-warning border-opacity-25 rounded-4 bg-light-subtle h-100">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <div class="small fw-bold text-muted text-uppercase" style="letter-spacing: 0.5px;">Expiring / Renewing (30D)</div>
                                    <span class="badge bg-warning text-dark">{{ stats.complianceRisks?.expiring?.length || 0 }} Items</span>
                                </div>
                                 <div class="list-group list-group-flush bg-transparent">
                                    <div *ngFor="let b of $any(stats.complianceRisks?.expiring)" class="list-group-item bg-transparent px-0 py-2 border-dashed d-flex justify-content-between x-small fw-bold align-items-center">
                                        <div class="d-flex align-items-center gap-2">
                                            <span>{{ $any(b).softwareName }}</span>
                                            <span *ngIf="$any(b).isSubscription" class="badge bg-indigo-subtle text-indigo x-small">SUB</span>
                                        </div>
                                        <span class="text-danger">{{ $any(b).expiryDate | date:'mediumDate' }}</span>
                                    </div>
                                    <div *ngIf="!stats.complianceRisks?.expiring?.length" class="text-center py-3 text-muted x-small">No upcoming expiries.</div>
                                 </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="p-4 border border-danger border-opacity-25 rounded-4 bg-light-subtle h-100">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <div class="small fw-bold text-muted text-uppercase" style="letter-spacing: 0.5px;">License Utilization Alerts</div>
                                    <span class="badge bg-danger">Critical threshold</span>
                                </div>
                                 <div class="list-group list-group-flush bg-transparent">
                                    <div *ngFor="let c of $any(stats.complianceRisks?.lowCap)" class="list-group-item bg-transparent px-0 py-2 border-dashed d-flex justify-content-between x-small fw-bold">
                                        <span>{{ $any(c).softwareName }}</span>
                                        <span class="text-danger">{{ $any(c).usage }}% Seats Occupied</span>
                                    </div>
                                    <div *ngIf="!stats.complianceRisks?.lowCap?.length" class="text-center py-3 text-muted x-small">Capacity is healthy.</div>
                                 </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- FULFILLMENT & ACKNOWLEDGMENT QUEUE: ADMIN ONLY -->
        <div class="row g-4 mb-4">
            <!-- Paid Software Fulfillment (Fulfillment Queue) -->
            <div class="col-md-7">
                <div class="card border-0 shadow-sm p-4 border-top border-4 border-primary h-100">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5 class="fw-bold m-0"><i class="bi bi-box-seam me-2 text-primary"></i>Paid Provisioning Queue</h5>
                        <span class="badge bg-soft-primary text-primary border rounded-pill px-3">{{ stats.fulfillmentQueue?.length || 0 }} Paid Pending</span>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-hover align-middle">
                            <thead class="bg-light">
                                <tr class="x-small text-muted text-uppercase">
                                    <th>Requester</th>
                                    <th>Software</th>
                                    <th class="text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr *ngFor="let r of $any(stats.fulfillmentQueue)">
                                    <td>
                                        <div class="fw-bold small">{{ $any(r).requesterName }}</div>
                                        <div class="x-small text-muted">Paid Software</div>
                                    </td>
                                    <td>
                                        <div class="fw-bold text-primary">{{ $any(r).softwareName }}</div>
                                    </td>
                                    <td class="text-end">
                                        <button class="btn btn-primary rounded-pill px-4 btn-sm fw-bold shadow-sm" (click)="openFulfillmentModal($any(r))">
                                            FULFILL
                                        </button>
                                    </td>
                                </tr>
                                <tr *ngIf="!stats.fulfillmentQueue || stats.fulfillmentQueue.length === 0">
                                    <td colspan="3" class="text-center py-5 text-muted small">
                                        No paid requests pending.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Free Software Acknowledgment (Security Review) -->
            <div class="col-md-5">
                <div class="card border-0 shadow-sm p-4 border-top border-4 border-info h-100">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h5 class="fw-bold m-0"><i class="bi bi-shield-check me-2 text-info"></i>Software Self-Service Acknowledge</h5>
                        <span class="badge bg-soft-info text-info border rounded-pill px-3">{{ stats.acknowledgmentQueue?.length || 0 }} Free Pending</span>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-hover align-middle">
                            <thead class="bg-light">
                                <tr class="x-small text-muted text-uppercase">
                                    <th>Requester</th>
                                    <th>Software</th>
                                    <th class="text-end">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr *ngFor="let r of $any(stats.acknowledgmentQueue)">
                                    <td>
                                        <div class="fw-bold small">{{ $any(r).requesterName }}</div>
                                    </td>
                                    <td>
                                        <div class="fw-bold text-info">{{ $any(r).softwareId ? $any(r).softwareName : ($any(r).customSoftwareName || 'Manual Entry') }}</div>
                                        <div *ngIf="!$any(r).softwareId" class="x-small text-muted italic">New Tool Request</div>
                                    </td>
                                    <td class="text-end">
                                        <div class="d-flex flex-column align-items-end gap-1">
                                            <button class="btn btn-info text-white rounded-pill px-3 btn-sm fw-bold shadow-sm" (click)="acknowledgeRequest($any(r).requestId, $any(r).register)">
                                                APPROVE
                                            </button>
                                            <div *ngIf="!$any(r).softwareId" class="form-check x-small">
                                                <input class="form-check-input" type="checkbox" [(ngModel)]="$any(r).register" id="regMaster{{$any(r).requestId}}">
                                                <label class="form-check-label text-muted" for="regMaster{{$any(r).requestId}}">Reg. in Master</label>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                                <tr *ngIf="!stats.acknowledgmentQueue || stats.acknowledgmentQueue.length === 0">
                                    <td colspan="3" class="text-center py-5 text-muted small">
                                        No free tools awaiting review.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <!-- ENTERPRISE FISCAL GOVERNANCE: GLOBAL IT PORTFOLIO -->
        <div class="row g-4 mb-4">
            <div class="col-md-3">
                <div class="card border-0 shadow-sm bg-gradient-primary text-white p-3 h-100 dash-card">
                    <div class="small opacity-75">IT Estate Valuation</div>
                    <div class="display-6 fw-bold text-white">$ {{ stats.totalBookValue || 0 | number:'1.0-0' }}</div>
                    <div class="mt-2 x-small fw-bold text-uppercase opacity-75">Net Asset Book Value</div>
                    <div class="mt-2 p-2 bg-white bg-opacity-10 rounded x-small">
                        Original TCO: <span class="fw-bold">$ {{ stats.totalValue || 0 | number:'1.0-0' }}</span>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card border-0 shadow-sm bg-gradient-primary-to-secondary text-white p-3 h-100 dash-card">
                    <div class="small opacity-75">Vendor & Contract Risk</div>
                    <div class="display-6 fw-bold text-white">{{ stats.contractAlerts || 0 }}</div>
                    <div class="mt-2 x-small fw-bold text-uppercase opacity-75">Impending Renewals (90D)</div>
                    <div class="mt-2 p-2 bg-white bg-opacity-10 rounded x-small">
                        <i class="bi bi-shield-lock me-1"></i> Governance Verified
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card border-0 shadow-sm p-3 h-100 dash-card" [ngClass]="stats.complianceViolations > 0 ? 'bg-danger text-white' : 'bg-gradient-success text-white'">
                    <div class="small opacity-75">Governance Compliance</div>
                    <div class="display-6 fw-bold text-white">{{ stats.compliancePercent || 0 }}%</div>
                    <div class="mt-2 x-small fw-bold text-uppercase opacity-75">Policy Adherence Rate</div>
                    <div class="mt-2 p-2 bg-white bg-opacity-10 rounded x-small">
                        {{ stats.complianceViolations || 0 }} Critical Violations
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card border-0 shadow-sm bg-dark text-white p-3 h-100 dash-card">
                    <div class="small opacity-75">Fiscal Efficiency</div>
                    <div class="display-6 fw-bold text-white">$ {{ stats.wasteEstimate || 0 | number:'1.0-0' }}</div>
                    <div class="mt-2 x-small fw-bold text-uppercase text-warning">Licence Leakage / Waste</div>
                    <div class="mt-2 p-2 bg-white bg-opacity-10 rounded x-small">
                        Estimated Annual Savings
                    </div>
                </div>
            </div>
        </div>
      </div>

      <!-- HR VIEW: TALENT IT GOVERNANCE -->
      <div *ngIf="token.isHR()" class="animate-fade-in">
        
        <!-- HR VIEW: TALENT IT GOVERNANCE (2-Card Simplified Layout) -->
        <div class="row g-4 mb-4">
          <!-- CARD 1: WORKFORCE SNAPSHOT -->
          <div class="col-md-6">
            <div class="card border-0 shadow-sm p-4 bg-white h-100 dash-card border-top border-4 border-primary">
              <div class="d-flex justify-content-between align-items-center mb-3">
                  <div>
                      <h5 class="fw-bold m-0 text-dark">Workforce Snapshot</h5>
                      <div class="small text-muted">Active Employee Census</div>
                  </div>
                  <div class="p-3 bg-primary bg-opacity-10 rounded-circle text-primary">
                      <i class="bi bi-people-fill h4 m-0"></i>
                  </div>
              </div>
              
              <div class="row text-center mt-3 g-0">
                  <div class="col border-end">
                      <div class="display-5 fw-bold text-dark">{{ stats.totalEmployees || 0 }}</div>
                      <div class="x-small text-uppercase text-muted fw-bold">Total Staff</div>
                  </div>
                  <div class="col border-end">
                      <div class="display-5 fw-bold text-primary">{{ stats.managerCount || 0 }}</div>
                      <div class="x-small text-uppercase text-muted fw-bold">Managers</div>
                  </div>
                  <div class="col">
                     <div class="display-5 fw-bold" [ngClass]="stats.unassignedCount > 0 ? 'text-danger' : 'text-success'">{{ stats.unassignedCount || 0 }}</div>
                     <div class="x-small text-uppercase text-muted fw-bold">Unassigned</div>
                  </div>
              </div>
            </div>
          </div>

          <!-- CARD 2: ACTION REQUIRED -->
          <div class="col-md-6">
            <div class="card border-0 shadow-sm p-4 bg-white h-100 dash-card border-top border-4 border-warning">
              <div class="d-flex justify-content-between align-items-center mb-3">
                  <div>
                      <h5 class="fw-bold m-0 text-dark">Attention Needed</h5>
                      <div class="small text-muted">Pending HR/IT Actions</div>
                  </div>
                  <div class="p-3 bg-warning bg-opacity-10 rounded-circle text-warning">
                      <i class="bi bi-exclamation-diamond-fill h4 m-0"></i>
                  </div>
              </div>

              <div class="d-flex flex-column gap-3 mt-2">
                  <!-- Onboarding Alert -->
                  <div class="d-flex justify-content-between align-items-center p-3 rounded border" [ngClass]="(stats.pendingOnboarding?.length || 0) > 0 ? 'bg-success-subtle border-success' : 'bg-light'">
                      <div class="d-flex align-items-center gap-3">
                          <span class="badge bg-success rounded-pill px-3">{{ stats.pendingOnboarding?.length || 0 }}</span>
                          <div>
                              <div class="fw-bold small text-dark">New Joiners</div>
                              <div class="x-small text-muted">Awaiting asset provisioning</div>
                          </div>
                      </div>
                      <button class="btn btn-sm btn-outline-success rounded-pill fw-bold px-3" (click)="openHRModal('onboarding')">View</button>
                  </div>

                  <!-- Offboarding Alert -->
                  <div class="d-flex justify-content-between align-items-center p-3 rounded border" [ngClass]="(stats.assetRecovery?.length || 0) > 0 ? 'bg-danger-subtle border-danger' : 'bg-light'">
                      <div class="d-flex align-items-center gap-3">
                           <span class="badge bg-danger rounded-pill px-3">{{ stats.assetRecovery?.length || 0 }}</span>
                           <div>
                              <div class="fw-bold small text-dark">Asset Recovery</div>
                              <div class="x-small text-muted">Ex-employees holding assets</div>
                          </div>
                      </div>
                      <button class="btn btn-sm btn-outline-danger rounded-pill fw-bold px-3" (click)="openHRModal('recovery')">Reclaim</button>
                  </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MANAGER VIEW: DEPT BUDGET & COMPLIANCE -->
      <div *ngIf="token.isManager()" class="animate-fade-in">
        <div class="row g-4 mb-4">
            <!-- Resource Utilization -->
            <div class="col-md-3">
               <div class="card border-0 shadow-sm p-4 h-100 text-center dash-card">
                   <div class="text-muted small mb-1">Resource Utilization</div>
                   <div class="h2 fw-bold text-success">{{ stats.utilizationPercent || 0 }}%</div>
                   <div class="progress mt-2" style="height: 6px;">
                       <div class="progress-bar bg-success" [style.width.%]="stats.utilizationPercent || 0"></div>
                   </div>
                   <p class="mt-3 small text-muted mb-0">
                       {{ stats.assignedAssets || 0 }} / {{ stats.totalAssets || 0 }} Assets
                   </p>
               </div>
            </div>
            <!-- License Compliance -->
            <div class="col-md-3">
               <div class="card border-0 shadow-sm p-4 h-100 text-center dash-card">
                   <div class="text-muted small mb-1">Compliance Status</div>
                   <div class="h2 fw-bold" [ngClass]="{
                       'text-success': stats.complianceStatus === 'OK',
                       'text-warning': stats.complianceStatus === 'Warning',
                       'text-danger': stats.complianceStatus === 'Violation'
                   }">{{ stats.complianceStatus || 'OK' }}</div>
                   <div class="mt-2 small text-muted">
                      <div *ngIf="stats.expiredLicenses > 0" class="text-warning">⚠️ {{ stats.expiredLicenses }} Expired</div>
                      <div *ngIf="stats.prohibitedApps > 0" class="text-danger">🚫 {{ stats.prohibitedApps }} Prohibited</div>
                      <div *ngIf="!stats.expiredLicenses && !stats.prohibitedApps" class="text-success">✅ Healthy</div>
                   </div>
               </div>
            </div>
            <!-- Financials: Dept Spend -->
            <div class="col-md-3">
                <div class="card border-0 shadow-sm p-4 h-100 text-center dash-card bg-indigo text-white">
                    <div class="small opacity-75 mb-1">Department SW Spend</div>
                    <div class="h2 fw-bold mb-0">$ {{ stats.totalSpend || 0 | number:'1.0-2' }}</div>
                    <div class="mt-3 x-small fw-bold text-uppercase opacity-75">Active License Value</div>
                </div>
            </div>
            <!-- Financials: Spend Per Head -->
            <div class="col-md-3">
                <div class="card border-0 shadow-sm p-4 h-100 text-center dash-card bg-primary text-white">
                    <div class="small opacity-75 mb-1">Avg Spend / Head</div>
                    <div class="h2 fw-bold mb-0">$ {{ stats.avgSpendPerHead || 0 | number:'1.0-2' }}</div>
                    <div class="mt-3 x-small fw-bold text-uppercase opacity-75">Fiscal Efficiency</div>
                </div>
            </div>
        </div>

        <div class="row g-4 mb-4">
            <div class="col-12">
               <div class="card border-0 shadow-sm p-4 dash-card bg-white border-start border-4 border-primary">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h5 class="fw-bold mb-1">Team Governance Control</h5>
                            <p class="text-muted small mb-0">Managing <strong>{{ stats.totalAssets || 0 }}</strong> assets across your department.</p>
                        </div>
                        <div class="d-flex gap-2">
                           <button class="btn btn-outline-primary rounded-pill px-4" routerLink="/users">My Team</button>
                           <button class="btn btn-primary rounded-pill px-4" routerLink="/assets">Dept Assets</button>
                        </div>
                    </div>
               </div>
            </div>
        </div>

        <div class="row g-4">
           <!-- SOFTWARE APPROVAL QUEUE -->
           <div class="col-md-8">
               <div id="approval-section" class="card border-0 shadow-sm p-4 h-100">
                   <div class="d-flex justify-content-between align-items-center mb-3">
                       <h5 class="fw-bold m-0"><i class="bi bi-shield-check me-2 text-warning"></i>Pending Approvals</h5>
                       <span class="badge bg-warning-subtle text-dark border rounded-pill px-3">{{ stats.approvalQueue?.length || 0 }} Requests</span>
                   </div>
                   <div class="table-responsive">
                       <table class="table table-hover align-middle">
                           <thead>
                               <tr class="x-small text-muted text-uppercase">
                                    <th>Requester</th>
                                    <th>Software</th>
                                    <th>Date</th>
                                    <th class="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                               <tr *ngFor="let r of $any(stats.approvalQueue)">
                                   <td>
                                       <div class="fw-bold small">{{ $any(r).requesterName }}</div>
                                       <div class="x-small text-muted">Employee ID: #{{ $any(r).requestedByUserId }}</div>
                                   </td>
                                   <td>
                                       <div class="badge bg-soft-info text-info small">{{ $any(r).softwareName }}</div>
                                   </td>
                                   <td class="small text-muted">{{ $any(r).requestDate | date:'shortDate' }}</td>
                                   <td class="text-end">
                                       <button class="btn btn-sm btn-success me-2 rounded-pill px-3" (click)="approveRequest($any(r).requestId)">Approve</button>
                                       <button class="btn btn-sm btn-outline-danger rounded-pill px-3" (click)="rejectRequest($any(r).requestId)">Reject</button>
                                   </td>
                               </tr>
                               <tr *ngIf="!stats.approvalQueue || stats.approvalQueue?.length === 0">
                                   <td colspan="4" class="text-center py-5 text-muted small">
                                       <i class="bi bi-check2-circle h2 d-block mb-2 text-success opacity-50"></i>
                                       No pending software approvals for your team.
                                   </td>
                               </tr>
                           </tbody>
                       </table>
                   </div>
               </div>
           </div>

           <!-- RECENT ACTIVITY -->
           <div class="col-md-4">
                <div class="card border-0 shadow-sm p-4 h-100 bg-light">
                    <h5 class="fw-bold mb-3 small uppercase">Management Tips</h5>
                    <div class="p-3 bg-white rounded border-start border-3 border-warning mb-3">
                        <div class="small fw-bold">Software Governance</div>
                        <p class="x-small text-muted mb-0">Approve requests only for business-essential software to optimize license spend.</p>
                    </div>
                    <div class="p-3 bg-white rounded border-start border-3 border-info">
                        <div class="small fw-bold">Compliance Check</div>
                        <p class="x-small text-muted mb-0">Ensure your team members are not using prohibited software which might trigger security alerts.</p>
                    </div>
                </div>
           </div>
        </div>
      </div>

      <!-- EMPLOYEE VIEW: SELF-SERVICE PORTAL -->
      <div *ngIf="token.isEmployee()" class="animate-fade-in">
        
        <!-- NEW: EMPLOYEE APPROVAL ALERT CENTER -->
        <div *ngIf="getRecentlyApprovedRequests().length > 0" class="mb-4">
            <div class="alert bg-success text-white border-0 shadow-sm rounded-4 d-flex align-items-center p-4">
                <i class="bi bi-patch-check-fill h1 mb-0 me-4 text-white opacity-75"></i>
                <div class="flex-grow-1">
                    <h5 class="fw-bold mb-1">Software Request Approved!</h5>
                    <p class="mb-0 opacity-90 small">
                        Your request for <strong>{{ getRecentlyApprovedRequests()[0].softwareName }}</strong> has been approved and fulfilled by IT. 
                        {{ getRecentlyApprovedRequests().length > 1 ? 'Plus ' + (getRecentlyApprovedRequests().length - 1) + ' others.' : '' }}
                    </p>
                </div>
                <button class="btn btn-light rounded-pill px-4 fw-bold text-success shadow-sm ms-3" (click)="dismissNotification()">Got it</button>
            </div>
        </div>
        
        <!-- DEVICE HEALTH & PROFILE -->
        <div class="card border-0 shadow-sm mb-4 bg-white overflow-hidden">
            <div class="row g-0 align-items-center">
                <div class="col-md-8 p-4">
                    <div class="d-flex align-items-center gap-3 mb-2">
                        <div class="badge bg-soft-primary text-primary px-3 py-2 rounded-pill border">Digital Workspace</div>
                        <span class="x-small text-muted text-uppercase fw-bold" style="letter-spacing: 1px;">Personal Asset Compliance</span>
                    </div>
                    <h3 class="fw-bold text-dark mb-2">Employee Service & Health Portal</h3>
                    <div class="d-flex gap-4 mt-3">
                        <div class="text-muted small">
                            <i class="bi bi-person-circle me-1"></i> {{ stats.profile?.fullName }}
                        </div>
                        <div class="text-muted small">
                            <i class="bi bi-building me-1"></i> {{ stats.profile?.departmentName }}
                        </div>
                        <div class="text-muted small">
                            <i class="bi bi-person-badge me-1"></i> Manager: {{ stats.profile?.managerName }}
                        </div>
                    </div>
                </div>
                <div class="col-md-4 p-4 text-center border-start bg-light-subtle">
                    <div class="score-container position-relative d-inline-block">
                        <svg viewBox="0 0 36 36" class="circular-chart" style="width: 80px; height: 80px;">
                            <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#eee" stroke-width="3" />
                            <path class="circle" [attr.stroke]="stats.healthScore === 100 ? '#22c55e' : '#ef4444'" [attr.stroke-dasharray]="(stats.healthScore || 0) + ', 100'" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke-width="3" stroke-linecap="round" />
                            <text x="18" y="20.35" class="percentage" fill="#333" font-family="Outfit" font-weight="bold" font-size="8" text-anchor="middle">{{ stats.healthScore || 0 }}%</text>
                        </svg>
                        <div class="mt-1 small fw-bold text-uppercase" [ngClass]="stats.healthScore === 100 ? 'text-success' : 'text-danger'">{{ stats.healthScore === 100 ? 'Secure' : 'Warning' }}</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="row g-4">
          <!-- MY HARDWARE ASSETS -->
          <div class="col-md-5">
             <div class="card border-0 shadow-sm p-4 h-100">
                <h5 class="fw-bold mb-3"><i class="bi bi-laptop me-2 text-primary"></i>My Assigned Hardware</h5>
                <div class="d-flex flex-column gap-3">
                    <div *ngFor="let a of $any(stats.assets)" class="card border mb-2 shadow-sm">
                        <div class="card-body p-3 d-flex align-items-center gap-3">
                            <!-- Dynamic Icon Logic -->
                            <div class="p-3 rounded-circle d-flex align-items-center justify-content-center" 
                                 [ngClass]="{
                                    'bg-primary-subtle text-primary': isType($any(a).assetType, ['Laptop', 'Workstation']),
                                    'bg-info-subtle text-info': isType($any(a).assetType, ['Monitor', 'Display', 'Screen']),
                                    'bg-secondary-subtle text-dark': isType($any(a).assetType, ['Accessory', 'Peripheral']),
                                    'bg-success-subtle text-success': isType($any(a).assetType, ['Mobile', 'Phone', 'Tablet'])
                                 }" style="width: 50px; height: 50px;">
                                <i class="bi h4 m-0" [ngClass]="{
                                    'bi-laptop': isType($any(a).assetType, ['Laptop', 'Notebook']),
                                    'bi-pc-display': isType($any(a).assetType, ['Workstation', 'Desktop', 'PC']),
                                    'bi-display': isType($any(a).assetType, ['Monitor', 'Display', 'Screen']),
                                    'bi-mouse': isType($any(a).assetType, ['Accessory', 'Mouse', 'Keyboard']),
                                    'bi-phone': isType($any(a).assetType, ['Phone', 'Mobile']),
                                    'bi-tablet': isType($any(a).assetType, ['Tablet', 'iPad'])
                                }"></i>
                            </div>
                            
                            <div class="flex-grow-1">
                                <div class="fw-bold text-dark">{{ $any(a).manufacturer }} {{ $any(a).modelNumber }}</div>
                                <div class="x-small text-muted fw-bold text-uppercase mb-1 tracking-wide">
                                    {{ $any(a).assetTag }} &bull; {{ $any(a).assetType }}
                                </div>
                                <!-- Specs Display (Case Insensitive Check) -->
                                <div class="x-small text-muted d-flex gap-2 flex-wrap" 
                                     *ngIf="($any(a).cpu || $any(a).CPU) || ($any(a).ram || $any(a).RAM)">
                                    <span *ngIf="$any(a).cpu || $any(a).CPU" class="badge bg-light text-dark border">
                                        <i class="bi bi-cpu me-1"></i>{{ $any(a).cpu || $any(a).CPU }}
                                    </span>
                                    <span *ngIf="$any(a).ram || $any(a).RAM" class="badge bg-light text-dark border">
                                        <i class="bi bi-memory me-1"></i>{{ $any(a).ram || $any(a).RAM }}GB
                                    </span>
                                    <span *ngIf="$any(a).storage || $any(a).Storage" class="badge bg-light text-dark border">
                                        <i class="bi bi-hdd me-1"></i>{{ $any(a).storage || $any(a).Storage }}GB
                                    </span>
                                </div>
                                <div class="x-small text-muted mt-1" *ngIf="!($any(a).cpu || $any(a).CPU) && !($any(a).ram || $any(a).RAM)">
                                    <i class="bi bi-geo-alt me-1"></i>Location: {{ $any(a).location || $any(a).Location || 'Unassigned' }}
                                </div>
                            </div>

                            <div class="text-end align-self-start">
                                <span class="badge rounded-pill" [ngClass]="$any(a).isCompliant ? 'bg-success-subtle text-success border border-success' : 'bg-danger-subtle text-danger border border-danger'">
                                    {{ $any(a).isCompliant ? 'OK' : 'Risk' }}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div *ngIf="!stats.assets || stats.assets?.length === 0" class="text-center p-5 text-muted border border-dashed rounded bg-light-subtle">
                        <i class="bi bi-box-seam h2 mb-3 text-secondary opacity-50 d-block"></i>
                        No hardware assets currently assigned.
                    </div>
                </div>
                <button class="btn btn-outline-primary w-100 mt-auto rounded-pill py-2 shadow-sm fw-bold" routerLink="/assets">
                    View Full Hardware Details
                </button>
             </div>
          </div>

          <!-- SOFTWARE & REQUESTS -->
          <div class="col-md-7">
              <div class="card border-0 shadow-sm p-4 h-100">
                  <h5 class="fw-bold mb-3 d-flex justify-content-between align-items-center">
                     <span><i class="bi bi-grid-3x3-gap me-2 text-indigo"></i>My Software Entitlements</span>
                     <button class="btn btn-xs btn-outline-indigo px-3 py-1 rounded-pill x-small fw-bold" routerLink="/software">CATALOG</button>
                  </h5>
                  <div class="table-responsive" style="max-height: 250px;">
                      <table class="table table-sm table-hover align-middle">
                          <thead class="bg-light">
                              <tr class="x-small text-uppercase text-muted">
                                  <th>Software</th>
                                  <th>Asset</th>
                                  <th>Installed</th>
                                  <th>Health</th>
                              </tr>
                          </thead>
                          <tbody>
                              <tr *ngFor="let s of $any(stats.software)">
                                  <td class="fw-bold small">{{ $any(s).softwareName }}</td>
                                  <td class="small">{{ $any(s).assetTag }}</td>
                                  <td class="small text-muted">{{ $any(s).installedDate | date:'shortDate' }}</td>
                                  <td>
                                      <span class="badge" [ngClass]="$any(s).isProhibited ? 'bg-danger' : 'bg-success-subtle text-success'">
                                          {{ $any(s).isProhibited ? 'Audit Fail' : 'Official' }}
                                      </span>
                                  </td>
                              </tr>
                              <tr *ngIf="!stats.software || stats.software.length === 0">
                                  <td colspan="4" class="text-center p-4 text-muted small">No active software entitlements found.</td>
                              </tr>
                          </tbody>
                      </table>
                  </div>

                  <h5 class="fw-bold mt-4 mb-3 d-flex justify-content-between align-items-center">
                     <span><i class="bi bi-clock-history me-2 text-warning"></i>Recent Requests</span>
                     <span class="badge bg-warning-subtle text-dark border x-small">{{ stats.requests?.length || 0 }} Active</span>
                  </h5>
                  <div class="list-group list-group-flush list-group-sm">
                      <div *ngFor="let r of $any(stats.requests) | slice:0:3" class="list-group-item px-0 d-flex justify-content-between align-items-center">
                          <div>
                              <div class="fw-bold small">{{ $any(r).softwareName }}</div>
                              <div class="x-small text-muted">{{ $any(r).requestDate | date:'short' }}</div>
                          </div>
                          <div class="text-end">
                              <span class="badge rounded-pill px-2 border" [ngClass]="{
                                  'bg-info-subtle text-info border-info': $any(r).status.includes('Pending'),
                                  'bg-success-subtle text-success border-success': $any(r).status === 'Approved' || $any(r).status === 'Ready for Installation',
                                  'bg-primary-subtle text-primary border-primary': $any(r).status === 'Completed',
                                  'bg-danger-subtle text-danger border-danger': $any(r).status === 'Rejected'
                               }">{{ $any(r).status }}</span>
                              <div class="mt-1" *ngIf="$any(r).status === 'Ready for Installation'">
                                  <button class="btn btn-xs btn-success rounded-pill px-3 x-small fw-bold" (click)="selfInstall($any(r))">INSTALL NOW</button>
                              </div>
                              <div class="x-small text-muted" *ngIf="$any(r).status !== 'Ready for Installation'">
                                  <span class="fw-bold">MGR:</span> {{ $any(r).managerApprovalStatus || 'N/A' }}
                                  <div *ngIf="$any(r).itNote" class="mt-1 text-primary italic">
                                      <i class="bi bi-chat-left-text me-1"></i>IT: {{ $any(r).itNote }}
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
        </div>
      </div>
    </div>

    <!-- IT FULFILLMENT MODAL -->
    <div *ngIf="showFulfillmentModal" class="modal-backdrop fade show"></div>
    <div *ngIf="showFulfillmentModal" class="modal fade show d-block" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content border-0 shadow-lg">
                <div class="modal-header bg-dark text-white border-0">
                    <h5 class="modal-title fw-bold">Provision Software</h5>
                    <button type="button" class="btn-close btn-close-white" (click)="closeFulfillmentModal()"></button>
                </div>
                <div class="modal-body p-4">
                    <div class="alert bg-soft-primary text-primary border-primary border-opacity-10 d-flex gap-3 mb-4">
                        <i class="bi bi-info-circle-fill h4 mb-0"></i>
                        <div>
                            <div class="fw-bold">Fulfilling request for {{ selectedRequest?.requesterName }}</div>
                            <div class="small">Software: <strong>{{ selectedRequest?.softwareName }}</strong></div>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold text-uppercase">Target Asset for Installation</label>
                        <select class="form-select" [(ngModel)]="fulfillmentModel.assetId">
                            <option [value]="0">-- Select Asset --</option>
                            <option *ngFor="let a of userAssets" [value]="a.assetId">
                                {{ a.assetTag }} ({{ a.assetType }}) - {{ a.status }}
                            </option>
                        </select>
                        <div *ngIf="userAssets.length === 0" class="x-small text-danger mt-1">
                            ⚠️ No assets assigned to this user. Reclaim/Assign an asset first.
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold text-uppercase">IT Fulfillment Note</label>
                        <textarea class="form-control" rows="2" [(ngModel)]="fulfillmentModel.itNote" placeholder="E.g. Provisioned via SCCM..."></textarea>
                    </div>
                </div>
                <div class="modal-footer border-0 p-4 pt-0">
                    <button type="button" class="btn btn-light rounded-pill px-4" (click)="closeFulfillmentModal()">Cancel</button>
                    <button type="button" class="btn btn-primary rounded-pill px-4" (click)="fulfillRequest()" [disabled]="fulfillmentModel.assetId === 0">Confirm Fulfillment</button>
                </div>
            </div>
        </div>
    </div>

    <!-- HR QUICK VIEW MODAL -->
    <div *ngIf="showHRModal" class="modal-backdrop fade show"></div>
    <div *ngIf="showHRModal" class="modal fade show d-block" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content border-0 shadow-lg">
                <div class="modal-header" [ngClass]="hrModalType === 'onboarding' ? 'bg-success text-white' : 'bg-danger text-white'">
                    <h5 class="modal-title fw-bold">{{ hrModalTitle }}</h5>
                    <button type="button" class="btn-close btn-close-white" (click)="closeHRModal()"></button>
                </div>
                <div class="modal-body p-0">
                    <div class="table-responsive">
                        <table class="table table-hover align-middle mb-0">
                            <thead class="bg-light">
                                <tr class="x-small text-uppercase text-muted">
                                    <th class="ps-4">Name</th>
                                    <th>Role / Dept</th>
                                    <th *ngIf="hrModalType === 'onboarding'">Join Date</th>
                                    <th *ngIf="hrModalType === 'recovery'">Manager</th>
                                    <th class="text-end pe-4">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr *ngFor="let item of hrDataList" class="hover-table-row">
                                    <td class="ps-4">
                                        <div class="fw-bold text-dark">{{ item.fullName }}</div>
                                        <div class="x-small text-muted">{{ item.email }}</div>
                                    </td>
                                    <td>
                                        <div class="small fw-bold">{{ item.role }}</div>
                                        <div class="x-small text-muted">{{ item.departmentName || 'General' }}</div>
                                    </td>
                                    <td *ngIf="hrModalType === 'onboarding'" class="small text-muted">
                                        {{ item.createdAt | date:'mediumDate' }}
                                    </td>
                                    <td *ngIf="hrModalType === 'recovery'" class="small text-muted">
                                        {{ item.managerName || 'N/A' }}
                                    </td>
                                    <td class="text-end pe-4">
                                        <button class="btn btn-sm" [ngClass]="hrModalType === 'onboarding' ? 'btn-outline-success' : 'btn-outline-danger'" 
                                                (click)="goToProfile(item.fullName)">
                                            Go to Profile
                                        </button>
                                    </td>
                                </tr>
                                <tr *ngIf="hrDataList.length === 0">
                                    <td colspan="5" class="text-center p-5 text-muted">
                                        <i class="bi bi-check2-circle h1 d-block mb-3 text-success"></i>
                                        <div>Queue is empty. No actions pending.</div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer border-0">
                    <button type="button" class="btn btn-light rounded-pill px-4" (click)="closeHRModal()">Close</button>
                    <button type="button" class="btn btn-primary rounded-pill px-4" routerLink="/users" (click)="closeHRModal()">Open Employee Registry</button>
                </div>
            </div>
        </div>
    </div>
  `,
    styles: [`
    .dash-card { transition: transform 0.2s; cursor: default; }
    /* .dash-card:hover { transform: translateY(-3px); } */
    .underline { text-decoration: underline; }
    .pointer { cursor: pointer; }
    .x-small { font-size: 0.7rem; }
    .uppercase { text-transform: uppercase; letter-spacing: 0.5px; }
    .hover-card:hover { background: #f8f9fa; border-color: #0d6efd !important; }
    .circular-chart { display: block; margin: 10px auto; max-width: 100%; max-height: 250px; }
    .circle-bg { stroke: #eee; }
    .circle { animation: progress 1s ease-out forwards; }
    @keyframes progress { 0% { stroke-dasharray: 0 100; } }
    .bg-soft-primary { background-color: rgba(13, 110, 253, 0.1); }
    .bg-soft-success { background-color: rgba(34, 197, 94, 0.1); }
    .bg-light-subtle { background-color: #f8f9fa; }
    .bg-indigo { background-color: #6366f1; }
  `]
})
export class ManageEngineDashboardComponent implements OnInit {
    stats: any = {};
    enterpriseAlerts: any[] = [];
    isLoading: boolean = false;
    dismissedRequestIds: number[] = [];

    constructor(
        public token: TokenService,
        private api: ApiService,
        private toast: ToastService,
        private cdr: ChangeDetectorRef,
        private router: Router
    ) { }

    getGovernanceScore(): number {
        if (!this.stats) return 100;

        let score = 100;
        // Deduct for violations (Critical)
        score -= (this.stats.complianceViolations || 0) * 10;
        // Deduct for threshold alerts (Warning)
        score -= (this.stats.licenseAlerts || 0) * 5;
        // Deduct for pending requests (Maintenance)
        score -= (this.stats.pendingRequests || 0) * 2;
        // Deduct for warranty expiries (Planning)
        score -= (this.stats.warrantyAlerts || 0) * 3;

        return Math.max(0, Math.min(100, score));
    }

    getScoreColor(): string {
        const s = this.getGovernanceScore();
        if (s > 80) return '#22c55e'; // Success green
        if (s > 50) return '#eab308'; // Warning yellow
        return '#ef4444'; // Danger red
    }

    // Helper for Template
    isType(actual: string, targets: string[]): boolean {
        if (!actual) return false;
        const normalized = actual.toLowerCase().trim();
        return targets.some(t => normalized.includes(t.toLowerCase()));
    }

    navigateTo(url: string) {
        console.log('Dashboard: Navigating to:', url);

        // INTERNAL SCROLLING: Handle local anchors like Manager Approval queue
        if (url === 'scroll-to-approvals') {
            const el = document.getElementById('approval-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
            return;
        }

        // ENTERPRISE RESILIENCE: Map legacy or incorrect links from backend to valid frontend routes
        let target = url;
        if (url.includes('provisioning')) target = '/software/installations';
        if (url.includes('audit')) target = '/software-audit';

        // Handle absolute vs relative
        if (target.startsWith('/')) {
            this.router.navigateByUrl(target).catch(err => {
                console.error('Navigation failed', err);
                // Fallback: try removing leading slash
                this.router.navigate([target.substring(1)]);
            });
        } else {
            this.router.navigate([target]);
        }
    }

    ngOnInit() {
        // Load dismissed notifications from local storage
        const saved = localStorage.getItem('dismissed_alerts');
        if (saved) {
            this.dismissedRequestIds = JSON.parse(saved);
        }
        this.loadData();
    }

    loadData() {
        this.isLoading = true;

        // Parallelize calls
        if (this.token.isHR()) {
            this.api.get('dashboard/hr').subscribe({
                next: (res: any) => {
                    console.log('HR Dashboard Data:', res);
                    this.stats = {
                        ...res,
                        // Map backend fields to frontend expectations where names differ
                        pendingOnboarding: res.queue,
                        assetRecovery: res.assetsToRecover,
                        deptSummary: res.deptBreakdown.map((d: any) => ({ name: d.departmentName, count: d.employeeCount }))
                    };
                    this.isLoading = false;
                    this.cdr.detectChanges();
                },
                error: (err) => {
                    console.error('Failed to load HR dashboard', err);
                    this.toast.error('Failed to load dashboard metrics');
                    this.isLoading = false;
                    this.cdr.detectChanges();
                }
            });
        }
        else {
            // Admin/Manager/Employee existing flows
            let endpoint = 'dashboard/employee';
            if (this.token.isAdmin()) endpoint = 'dashboard/admin';
            else if (this.token.isManager()) endpoint = 'dashboard/manager';

            this.api.get(endpoint).subscribe({
                next: (res: any) => {
                    console.log('Dashboard Data Received:', res);
                    this.stats = res;
                    this.isLoading = false;
                    this.cdr.detectChanges();
                },
                error: () => {
                    this.isLoading = false;
                    this.cdr.detectChanges();
                }
            });

            if (this.token.isAdmin() || this.token.isManager()) {
                this.api.get('dashboard/enterprise-alerts').subscribe({
                    next: (res: any) => {
                        this.enterpriseAlerts = res;
                        this.cdr.detectChanges();
                    }
                });
            }
        }
    }

    // HR Quick View Modal
    showHRModal = false;
    hrModalTitle = '';
    hrModalType: 'onboarding' | 'recovery' = 'onboarding';
    hrDataList: any[] = [];

    openHRModal(type: 'onboarding' | 'recovery') {
        this.hrModalType = type;
        this.hrModalTitle = type === 'onboarding' ? 'New Joiners (Pending Provisioning)' : 'Asset Recovery (Ex-Employees)';
        this.hrDataList = type === 'onboarding' ? (this.stats.pendingOnboarding || []) : (this.stats.assetRecovery || []);
        this.showHRModal = true;
    }

    closeHRModal() {
        this.showHRModal = false;
        this.hrDataList = [];
    }

    goToProfile(name: string) {
        this.closeHRModal();
        this.router.navigate(['/users'], { queryParams: { search: name } });
    }

    showFulfillmentModal = false;
    selectedRequest: any = null;
    userAssets: any[] = [];
    fulfillmentModel = {
        assetId: 0,
        itNote: ''
    };

    openFulfillmentModal(req: any) {
        this.selectedRequest = req;
        this.showFulfillmentModal = true;
        this.fulfillmentModel = { assetId: 0, itNote: '' };

        // Fetch requester's assets so we can install software on one of them
        this.api.get(`users/${req.requestedByUserId}/resources`).subscribe((res: any) => {
            this.userAssets = res.assets || [];
        });
    }

    closeFulfillmentModal() {
        this.showFulfillmentModal = false;
        this.selectedRequest = null;
    }

    fulfillRequest() {
        if (this.fulfillmentModel.assetId === 0) {
            this.toast.warning("Please select an asset for installation.");
            return;
        }

        this.api.put(`software-requests/${this.selectedRequest.requestId}/fulfill`, this.fulfillmentModel).subscribe({
            next: () => {
                this.toast.success("Software fulfilled and installation recorded.");
                this.closeFulfillmentModal();
                this.loadData();
            },
            error: (err) => {
                this.toast.error(err.error || "Fulfillment failed.");
            }
        });
    }

    approveRequest(id: number) {
        this.api.put(`software-requests/${id}/approve`, { status: "Approved" }).subscribe(() => {
            this.toast.success("Request approved and sent to IT for fulfillment.");
            this.loadData();
        });
    }

    rejectRequest(id: number) {
        if (confirm("Are you sure you want to reject this request?")) {
            this.api.put(`software-requests/${id}/approve`, { status: "Rejected" }).subscribe(() => {
                this.toast.warning("Request has been rejected.");
                this.loadData();
            });
        }
    }

    acknowledgeRequest(id: number, registerInMaster: boolean = false) {
        this.api.put(`software-requests/${id}/acknowledge?registerInMaster=${registerInMaster}`, {}).subscribe({
            next: () => {
                this.toast.success(registerInMaster ? "Software registered in master and request approved." : "Security Acknowledged. Employee can now self-install.");
                this.loadData();
            },
            error: (err) => this.toast.error(err.error?.message || "Acknowledgment failed")
        });
    }

    selfInstall(req: any) {
        // Find the requester's main laptop
        this.api.get(`users/${this.token.getUserId()}/resources`).subscribe({
            next: (res: any) => {
                const assets = res.assets || [];
                // Simple logic: pick the first laptop, or the first available asset
                const targetAsset = assets.find((a: any) => a.assetType === 'Laptop') || assets[0];

                if (!targetAsset) {
                    this.toast.error("No compatible asset found for installation.");
                    return;
                }

                if (confirm(`Do you want to install ${req.softwareName} on your ${targetAsset.assetTag}?`)) {
                    this.api.put(`software-requests/${req.requestId}/self-install`, targetAsset.assetId).subscribe({
                        next: () => {
                            this.toast.success(`${req.softwareName} installed successfully!`);
                            this.loadData();
                        },
                        error: (err) => this.toast.error(err.error?.message || "Installation failed")
                    });
                }
            }
        });
    }
    getRecentlyApprovedRequests() {
        if (!this.stats?.requests) return [];
        const oneDayAgo = new Date();
        oneDayAgo.setDate(oneDayAgo.getDate() - 1);

        return this.stats.requests.filter((r: any) =>
            (r.status === 'Completed' || r.status === 'Approved' || r.status === 'Ready for Installation') &&
            new Date(r.requestDate) > oneDayAgo &&
            !this.dismissedRequestIds.includes(r.requestId)
        );
    }

    dismissNotification() {
        const recent = this.getRecentlyApprovedRequests();
        recent.forEach((r: any) => {
            if (!this.dismissedRequestIds.includes(r.requestId)) {
                this.dismissedRequestIds.push(r.requestId);
            }
        });
        localStorage.setItem('dismissed_alerts', JSON.stringify(this.dismissedRequestIds));
        // No need to loadData, Angular's change detection will hide it because getRecentlyApprovedRequests() returns []
    }
}
