import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, lastValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private accessKey = 'accessToken';
  private refreshKey = 'refreshToken';
  user$ = new BehaviorSubject<any | null>(null);
  isAuthenticated$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) {
    const token = localStorage.getItem(this.accessKey);
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.user$.next({ email: payload.email, role: payload.role });
        this.isAuthenticated$.next(true);
      } catch (e) {}
    }
  }

  async login(email: string, password: string): Promise<void> {
    const res: any = await lastValueFrom(this.http.post('http://localhost:3333/api/auth/login', { email, password }));
    if (res?.accessToken) localStorage.setItem(this.accessKey, res.accessToken);
    if (res?.refreshToken) localStorage.setItem(this.refreshKey, res.refreshToken);
    if (res?.user) this.user$.next(res.user);
    this.isAuthenticated$.next(!!res?.accessToken);
  }

  getToken(): string | null {
    return localStorage.getItem(this.accessKey);
  }

  logout() {
    localStorage.removeItem(this.accessKey);
    localStorage.removeItem(this.refreshKey);
    this.user$.next(null);
    this.isAuthenticated$.next(false);
  }
}
