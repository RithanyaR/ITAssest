import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TokenService } from '../services/token.service';
import { AuthService } from '../services/auth.service';

@Component({
  standalone: true,
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink],
  template: `
  <nav class="navbar">
    <div class="logo">IT Asset Manager</div>

    <ul>
      <li><a routerLink="/dashboard">Dashboard</a></li>

      <!-- ADMIN -->
      <ng-container *ngIf="isAdmin()">
        <li><a routerLink="/assets">Assets</a></li>
        <li><a routerLink="/software">Software</a></li>
        <li><a routerLink="/licenses">Licenses</a></li>
        <li><a routerLink="/installations">Installations</a></li>
        <li><a routerLink="/users">Users</a></li>
        <li><a routerLink="/reports">Reports</a></li>
      </ng-container>

      <!-- MANAGER -->
      <ng-container *ngIf="isManager()">
        <li><a routerLink="/team-assets">Team Assets</a></li>
        <li><a routerLink="/reports">Compliance</a></li>
      </ng-container>

      <!-- EMPLOYEE -->
      <ng-container *ngIf="isEmployee()">
        <li><a routerLink="/my-assets">My Assets</a></li>
        <li><a routerLink="/my-software">My Software</a></li>
      </ng-container>

      <!-- HR -->
      <ng-container *ngIf="isHR()">
        <li><a routerLink="/employees">Employees</a></li>
        <li><a routerLink="/asset-allocations">Asset Allocations</a></li>
      </ng-container>
    </ul>

    <div class="right">
      Role: {{ token.getRole() }}
      <button (click)="logout()">Logout</button>
    </div>
  </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      justify-content: space-between;
      background: #1f2937;
      padding: 12px;
      color: white;
    }
    ul { list-style: none; display: flex; gap: 15px; }
    a { color: white; text-decoration: none; }
  `]
})
export class NavbarComponent {
  constructor(public token: TokenService, private auth: AuthService) { }

  isAdmin() { return this.token.getRole() === 'Admin'; }
  isManager() { return this.token.getRole() === 'Manager'; }
  isEmployee() { return this.token.getRole() === 'Employee'; }
  isHR() { return this.token.getRole() === 'HR'; }

  logout() {
    this.auth.logout();
    location.href = '/';
  }
}
