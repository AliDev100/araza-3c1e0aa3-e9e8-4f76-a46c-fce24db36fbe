import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable()
export class AuthService {
  constructor(private http: HttpClient) {}
  login(payload: {email:string,password:string}): Observable<any> {
    return this.http.post('/api/auth/login', payload).pipe(tap((r:any)=>{
      if (r?.accessToken) localStorage.setItem('accessToken', r.accessToken);
      if (r?.refreshToken) localStorage.setItem('refreshToken', r.refreshToken);
    }));
  }
  getToken(){return localStorage.getItem('accessToken');}
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'sr_token';
  user$ = new BehaviorSubject<any | null>(null);
  isAuthenticated$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) {
    const raw = localStorage.getItem(this.tokenKey);
    if (raw) {
      try {
        const payload = JSON.parse(atob(raw.split('.')[1]));
        this.user$.next({ email: payload.email, role: payload.role });
        this.isAuthenticated$.next(true);
      } catch (e) {}
    }
  }

  async login(email: string, password: string) {
    const res: any = await this.http.post('/api/auth/login', { email, password }).toPromise();
    const token = res.accessToken;
    localStorage.setItem(this.tokenKey, token);
    const payload = JSON.parse(atob(token.split('.')[1]));
    this.user$.next({ email: payload.email, role: payload.role });
    this.isAuthenticated$.next(true);
  }

  getToken() {
    return localStorage.getItem(this.tokenKey);
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.user$.next(null);
    this.isAuthenticated$.next(false);
  }
}
