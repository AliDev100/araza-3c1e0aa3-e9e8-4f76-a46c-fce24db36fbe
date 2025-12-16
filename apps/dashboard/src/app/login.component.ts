import { Component } from '@angular/core';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="max-w-md">
      <form (ngSubmit)="submit()" class="bg-white p-4 rounded shadow">
        <label class="block mb-2">Email
          <input [(ngModel)]="email" name="email" class="w-full border p-2 rounded" />
        </label>
        <label class="block mb-2">Password
          <input [(ngModel)]="password" name="password" type="password" class="w-full border p-2 rounded" />
        </label>
        <div class="flex items-center gap-2">
          <button class="bg-blue-600 text-white px-4 py-2 rounded" type="submit">Login</button>
        </div>
        <div *ngIf="error" class="text-red-600 mt-2">{{ error }}</div>
      </form>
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
