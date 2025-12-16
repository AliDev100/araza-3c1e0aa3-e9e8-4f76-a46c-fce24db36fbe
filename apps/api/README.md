# API (NestJS)

Run the API locally:

```bash
cd apps/api
npm install
# set env vars (see ../../.env.example) or create .env
npm run start:dev
```

Endpoints (prefix `/api`):
- POST /api/auth/login { email, password } => { accessToken }
- POST /api/tasks (auth) => create task
- GET  /api/tasks (auth) => list tasks for user's org
- PUT  /api/tasks/:id (auth) => update task
- DELETE /api/tasks/:id (auth) => delete task
- GET /api/audit-log (Owner only)

Testing:

```bash
cd apps/api
npm run test
```

Notes:
- DB: SQLite by default at `apps/api/var/db.sqlite`. The app uses TypeORM `synchronize=true` for dev.
- Seed: `src/seed.ts` creates a default org and three users (owner/admin/viewer) with password `password`.
