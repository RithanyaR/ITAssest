import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TokenService } from '../services/token.service';

export function roleGuard(requiredRoles: string[]): CanActivateFn {
  return (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    const tokenService = inject(TokenService);
    const router = inject(Router);

    if (!tokenService.isLoggedIn()) {
      console.warn('RoleGuard: No session, redirecting to login');
      router.navigate(['/login'], { queryParamsHandling: 'preserve' });
      return false;
    }

    const userRole = tokenService.getRole().toLowerCase();
    const hasRole = requiredRoles.some(r => r.toLowerCase() === userRole);

    if (hasRole) {
      return true;
    } else {
      console.error(`RoleGuard: Access Denied. User role: "${userRole}", Required: [${requiredRoles.join(',')}]`);
      router.navigate(['/login'], { queryParamsHandling: 'preserve' });
      return false;
    }
  };
}
