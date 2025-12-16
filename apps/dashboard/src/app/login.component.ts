import { Component } from '@angular/core';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500">
      <div class="w-full max-w-md bg-white/90 backdrop-blur-md rounded-xl shadow-xl p-6">
        <div class="text-center mb-4">
          <img src="assets/logo.svg" alt="logo" class="mx-auto w-20 h-20 rounded-full shadow" />
          <h2 class="text-2xl font-extrabold mt-4">Secure Tasks</h2>
          <p class="text-sm text-gray-600">Secure RBAC Dashboard — sign in to continue</p>
        </div>

        <form (ngSubmit)="submit()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Email</label>
            <input [(ngModel)]="email" name="email" type="email" required class="mt-1 block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Password</label>
            <input [(ngModel)]="password" name="password" type="password" required class="mt-1 block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>

          <div class="flex items-center justify-between">
            <div class="text-sm">
              <a class="font-medium text-indigo-600 hover:text-indigo-500" href="#">Forgot password?</a>
            </div>
          </div>

          <div>
            <button type="submit" class="w-full inline-flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700">Sign in</button>
          </div>

          <div *ngIf="error" class="text-red-600 text-sm text-center">{{ error }}</div>
        </form>

        <div class="mt-6 text-center text-xs text-gray-500">Demo credentials: <strong>admin@gmail.com</strong> / <strong>password123</strong></div>
      </div>
    </div>
  `
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  constructor(private auth: AuthService) {}

  async submit() {
    this.error = '';
    try {
      await this.auth.login(this.email, this.password);
    } catch (e: any) {
      this.error = e?.error?.message || 'Login failed';
    }
  }
}
