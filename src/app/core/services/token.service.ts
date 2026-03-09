import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  private TOKEN_KEY = 'token';
  private ROLE_KEY = 'role';
  private NAME_KEY = 'name';
  private USER_ID_KEY = 'userId';

  // ✅ SAVE SESSION
  save(token: string, role?: string, name?: string, userId?: number): void {
    console.log('TokenService: Saving session...', { role, name, userId });
    localStorage.setItem(this.TOKEN_KEY, token);

    // Dynamic Role Discovery
    let finalRole = role || (this.getUserFromToken(token)?.role);

    if (finalRole) {
      console.log('TokenService: Final Role Resolved:', finalRole);
      localStorage.setItem(this.ROLE_KEY, finalRole);
    } else {
      console.warn('TokenService: Could not resolve role from response or token!');
    }

    if (name) localStorage.setItem(this.NAME_KEY, name);
    if (userId) localStorage.setItem(this.USER_ID_KEY, userId.toString());
  }

  // ✅ JWT DECODER (Built-in to avoid extra deps)
  private getUserFromToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));

      // Map standard claims to our app properties
      // .NET claims usually have long URIs or short "role" keys
      const role = decoded['role'] ||
        decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
        decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role'];

      const name = decoded['unique_name'] ||
        decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];

      const userId = decoded['UserId'] ||
        decoded['nameid'];

      return { role, name, userId };
    } catch (e) {
      console.error('TokenService: Error decoding JWT', e);
      return null;
    }
  }

  // ✅ GET TOKEN (used by interceptor)
  get(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRole(): string {
    return (localStorage.getItem(this.ROLE_KEY) || '').toLowerCase().trim();
  }

  isAdmin(): boolean {
    return this.getRole() === 'admin';
  }

  isHR(): boolean {
    return this.getRole() === 'hr';
  }

  isManager(): boolean {
    return this.getRole() === 'manager';
  }

  isEmployee(): boolean {
    return this.getRole().includes('employee');
  }

  getName(): string {
    return localStorage.getItem(this.NAME_KEY) || '';
  }

  getUserId(): number {
    return parseInt(localStorage.getItem(this.USER_ID_KEY) || '0');
  }

  getUser() {
    const name = localStorage.getItem(this.NAME_KEY);
    const role = localStorage.getItem(this.ROLE_KEY);
    const userId = localStorage.getItem(this.USER_ID_KEY);
    if (name && role && userId) {
      return { name, role, userId: parseInt(userId) };
    }
    return null;
  }

  isLoggedIn(): boolean {
    return !!this.get();
  }

  // ✅ CLEAR SESSION
  clear(): void {
    localStorage.clear();
  }
}
