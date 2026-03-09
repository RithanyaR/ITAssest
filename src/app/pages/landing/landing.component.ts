import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
    standalone: true,
    selector: 'app-landing',
    imports: [CommonModule, RouterModule],
    templateUrl: './landing.component.html',
    styleUrls: ['./landing.component.css']
})
export class LandingComponent {
    roles = [
        {
            id: 'employee',
            title: 'Employee',
            description: 'View your assigned assets, software licenses, and request new installations.',
            icon: 'bi-person',
            color: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
        },
        {
            id: 'manager',
            title: 'Manager',
            description: 'Manage your team assets, track compliance, and approve software requests.',
            icon: 'bi-people',
            color: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
        },
        {
            id: 'hr',
            title: 'HR Specialist',
            description: 'Onboard employees, manage departments, and trigger exit workflows.',
            icon: 'bi-person-badge',
            color: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)'
        },
        {
            id: 'admin',
            title: 'System Admin',
            description: 'Full governance over IT assets, software library, and license auditing.',
            icon: 'bi-shield-lock',
            color: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
        }
    ];

    constructor(private router: Router) { }

    selectRole(roleId: string) {
        this.router.navigate(['/login'], { queryParams: { role: roleId } });
    }
}
