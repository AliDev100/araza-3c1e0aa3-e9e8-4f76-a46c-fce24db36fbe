# Secure Task Management System

This repository contains a Secure Task Management System (NX monorepo) with a NestJS API and shared libs. The dashboard frontend scaffolding is included.

See `apps/api` for the backend and `apps/dashboard` for the Angular dashboard.

Getting started (developer):

- Install repository dependencies (from repo root):

```powershell
npm ci
```

- Run the API (development, uses SQLite by default):

```powershell
npm --prefix apps/api ci
npm --prefix apps/api run start:dev
```

- Run the dashboard (Angular dev server):

```powershell
npm --prefix apps/dashboard ci
npm --prefix apps/dashboard start
```

Running tests:

- API unit & e2e tests:

```powershell
npm --prefix apps/api run test
```

- Dashboard unit tests (Jest) and e2e (Cypress):

```powershell
npm --prefix apps/dashboard run test
npm --prefix apps/dashboard run e2e
```

Environment and production notes:

- The API can be pointed to Postgres by setting `DATABASE_URL` in the environment. When using Postgres, set `PGSSL=true` if your provider requires SSL and disable automatic schema `synchronize` in production migrations.
- Essential env vars (see `apps/api/.env.example`): `JWT_SECRET`, `DATABASE_URL` (optional), `JWT_EXP`, `REFRESH_EXP_DAYS`, `RATE_LIMIT_WINDOW_MIN`, `RATE_LIMIT_MAX`, `PGSSL`.

What's implemented in this workspace:

- NestJS API with entities: `User`, `Organization`, `Task`, `AuditLog`, `RefreshToken`.
- JWT authentication with access + refresh token rotation and revocation.
- RBAC: `@Roles`, `@Permissions` decorators and guards; a permission map used to protect routes.
- Audit logging on create/update/delete/reorder of tasks.
- Security middleware: Helmet, rate limiting, XSS and sanitize middleware wired in `main.ts`.
- Dashboard: Angular CLI-style app with CDK drag-and-drop to reorder tasks, Chart.js integration for simple status counts, and Tailwind CSS configured.


Notes and important operational details:

- Tailwind is integrated for utility-first styling. Run the dashboard build after `npm ci` to ensure PostCSS processes Tailwind.
- Drag-and-drop persists order to the API via `POST /api/tasks/reorder`.
- Dashboard unit tests (Jest) and a Cypress smoke test are scaffolded. CI is configured to run API tests, dashboard unit tests and build.

Troubleshooting and expected commands:

- If you see module resolution errors like "Cannot find module '@secure-rbac/data'" when starting the API with `ts-node-dev`, start the API using the provided script which registers runtime path mapping:

```powershell
npm --prefix apps/api ci
npm --prefix apps/api run start:dev
```

The `start:dev` script registers `tsconfig-paths` so the TypeScript path aliases used in this monorepo resolve at runtime.

- To run the dashboard development server:

```powershell
npm --prefix apps/dashboard install --legacy-peer-deps
npm --prefix apps/dashboard start
```

If Angular CLI reports schema errors about `browserTarget`, ensure `apps/dashboard/angular.json` contains a `serve.options.browserTarget` entry (this repository's `angular.json` has that configured).

Testing and CI:

- API tests (Jest) run with:

```powershell
npm --prefix apps/api run test
```

- Dashboard unit tests (Jest) run with:

```powershell
npm --prefix apps/dashboard run test
```

- Dashboard E2E (Cypress) run with:

```powershell
npm --prefix apps/dashboard run e2e
```

Repository completeness:

- This repository includes a fully implemented NestJS API (entities, JWT auth with refresh token rotation, RBAC, audit logging) and an Angular dashboard with drag-and-drop, Chart.js visualization and Tailwind styling. CI is configured to run API tests and build the dashboard.


