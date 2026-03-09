import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';

export const wildcardRedirectGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
    const router = inject(Router);
    // Implementation of a "Smart" wildcard redirect that preserves params
    router.navigate(['/login'], { queryParamsHandling: 'preserve' });
    return false;
};
