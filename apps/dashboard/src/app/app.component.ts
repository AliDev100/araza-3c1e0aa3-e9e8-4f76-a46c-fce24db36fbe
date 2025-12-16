import { Component } from '@angular/core';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  template: `
    <div class="min-h-screen bg-gray-100 p-6">
      <nav class="max-w-4xl mx-auto flex items-center justify-between py-4">
        <div class="flex items-center gap-3">
          <img src="assets/logo.svg" class="w-10 h-10 rounded-full" alt="logo" />
          <span class="text-lg font-bold">Secure Tasks</span>
        </div>
        <div class="text-sm text-gray-600">A demo RBAC task manager</div>
      </nav>

      <main class="max-w-4xl mx-auto mt-8">
        <ng-container *ngIf="auth.isAuthenticated$ | async; else login">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center justify-between mb-4">
              <div>
                <div class="text-sm text-gray-500">Welcome</div>
                <div class="font-semibold">{{ (auth.user$ | async)?.email }}</div>
              </div>
              <div>
                <button (click)="auth.logout()" class="px-3 py-1 bg-red-500 text-white rounded">Logout</button>
              </div>
            </div>
            <app-tasks></app-tasks>
          </div>
        </ng-container>
        <ng-template #login>
          <app-login></app-login>
        </ng-template>
      </main>
    </div>
  `
})
export class AppComponent {
  constructor(public auth: AuthService) {}
}
