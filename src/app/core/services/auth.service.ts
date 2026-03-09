import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { TokenService } from './token.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = 'https://localhost:7177/api/auth';

  // Real-world pattern: Centralized state
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private token: TokenService
  ) {
    // Restore state from storage on init
    const user = this.token.getUser();
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  login(data: any) {
    return this.http.post<any>(`${this.baseUrl}/login`, data).pipe(
      tap(res => {
        // Defensive check for property casing (case-resilient extraction)
        const token = res.token || res.Token;
        const role = res.role || res.Role;
        const name = res.name || res.Name;
        const userId = res.userId || res.UserId;

        console.log('AuthService: Processed login response:', { hasToken: !!token, role });

        // Encapsulate session saving in the service
        this.token.save(token, role, name, userId);

        this.currentUserSubject.next({
          name: name,
          role: role,
          userId: userId
        });
      })
    );
  }

  register(data: any) {
    return this.http.post<any>(`${this.baseUrl}/register`, data);
  }

  logout() {
    this.token.clear();
    this.currentUserSubject.next(null);
  }

  isLoggedIn() {
    return !!this.currentUserSubject.value;
  }
}
