import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from './token.service';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const token = tokenService.get();

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Global Enterprise Security Pattern: if 401, clear session and kick to login
      if (error.status === 401) {
        tokenService.clear();
        // Professional Pattern: Only kick to login if we AREN'T already trying to login/on login page
        // AND preserve the role=admin query parameters if we do redirect
        const currentUrl = router.url;
        if (!req.url.includes('auth/login') && !currentUrl.includes('/login')) {
          router.navigate(['/login'], { queryParamsHandling: 'preserve' });
        }
      }
      return throwError(() => error);
    })
  );
};
