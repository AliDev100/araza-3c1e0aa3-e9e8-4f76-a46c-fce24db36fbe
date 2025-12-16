import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <h1>Secure RBAC Dashboard</h1>
    <app-login></app-login>
    <app-tasks></app-tasks>
  `
})
export class AppComponent {}
import { Component } from '@angular/core';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  template: `
    <div class="container">
      <h1 class="text-2xl font-bold mb-4">Secure Tasks Dashboard</h1>
      <ng-container *ngIf="auth.isAuthenticated$ | async; else login">
        <div class="mb-4">Welcome: {{ (auth.user$ | async)?.email }} — Role: {{ (auth.user$ | async)?.role }}</div>
        <app-tasks></app-tasks>
      </ng-container>
      <ng-template #login>
        <app-login></app-login>
      </ng-template>
    </div>
  `
})
export class AppComponent {
  constructor(public auth: AuthService) {}
}
