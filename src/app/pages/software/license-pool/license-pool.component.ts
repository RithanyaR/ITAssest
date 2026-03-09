import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

@Component({
    standalone: true,
    selector: 'app-license-pool',
    imports: [CommonModule],
    template: `
    <div class="container mt-4 animate-fade-in">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2>License Pool & Seating Dashboard</h2>
        <span class="badge bg-primary px-3 py-2">Total Managed Licenses: {{ pool.length }}</span>
      </div>

      <div class="row">
        <div class="col-md-12">
          <div class="card shadow-sm border-0">
            <div class="card-body p-0">
              <table class="table table-hover mb-0">
                <thead class="bg-light">
                  <tr>
                    <th class="ps-4">Software Name</th>
                    <th>Type</th>
                    <th>Seats (Total)</th>
                    <th>Seats (Used)</th>
                    <th>Utilization</th>
                    <th>License Key</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let s of pool">
                    <td class="ps-4 fw-bold text-primary">{{ s.softwareName }}</td>
                    <td>
                        <span class="badge" [ngClass]="s.licenseType === 'User' ? 'bg-info-subtle text-info' : 'bg-warning-subtle text-warning'">
                            {{ s.licenseType || 'User-Based' }}
                        </span>
                    </td>
                    <td>{{ s.totalLicenses }}</td>
                    <td>
                        <span class="fw-bold">{{ s.usedLicenses }} Persons</span>
                    </td>
                    <td>
                        <div class="progress" style="height: 8px; width: 100px;">
                            <div class="progress-bar" [ngClass]="getUsageClass(s)" 
                                 [style.width.%]="(s.usedLicenses / s.totalLicenses) * 100"></div>
                        </div>
                    </td>
                    <td><code class="small">{{ s.licenseKey || 'N/A' }}</code></td>
                    <td>
                        <span class="badge" [ngClass]="s.usedLicenses >= s.totalLicenses ? 'bg-danger' : 'bg-success'">
                            {{ s.usedLicenses >= s.totalLicenses ? 'Full' : 'Available' }}
                        </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LicensePoolComponent implements OnInit {
    pool: any[] = [];

    constructor(private api: ApiService) { }

    ngOnInit() {
        this.api.get('software').subscribe((res: any) => {
            // In a real app we'd join with licenses, but for this demo Software has the license counts
            // Actually let's assume the software list now includes the license info
            this.pool = res;
        });
    }

    getUsageClass(s: any) {
        const pct = (s.usedLicenses / s.totalLicenses) * 100;
        if (pct > 90) return 'bg-danger';
        if (pct > 70) return 'bg-warning';
        return 'bg-success';
    }
}
