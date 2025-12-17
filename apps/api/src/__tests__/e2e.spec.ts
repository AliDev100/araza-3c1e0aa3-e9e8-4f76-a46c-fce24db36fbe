import request from 'supertest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { User } from '../entities/user.entity';
import { Role } from '@secure-rbac/data';
import { Organization } from '../entities/organization.entity';
import { Task } from '../entities/task.entity';
import { AuditLog } from '../entities/audit-log.entity';
import * as bcrypt from 'bcrypt';

describe('E2E Tasks', () => {
  let app: INestApplication;
  let server: any;
  let ds: DataSource;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    server = app.getHttpServer();

    // use the application's DataSource so seeds and app share the same connection
    ds = app.get(DataSource) as DataSource;
    // ensure schema exists
    if (!ds.isInitialized) await ds.initialize();

    // clear existing relevant tables to ensure a clean state
    await ds.getRepository(Task).clear();
    await ds.getRepository(User).clear();
    await ds.getRepository(Organization).clear();

    const org = ds.getRepository(Organization).create({ name: 'E2E Org' });
    await ds.getRepository(Organization).save(org);

    const owner = ds.getRepository(User).create({ email: 'e2e-owner@example.com', passwordHash: await bcrypt.hash('password', 10), role: Role.Owner as any, organization: org });
    await ds.getRepository(User).save(owner);

    const viewer = ds.getRepository(User).create({ email: 'e2e-viewer@example.com', passwordHash: await bcrypt.hash('password', 10), role: Role.Viewer as any, organization: org });
    await ds.getRepository(User).save(viewer);
  });

  afterAll(async () => {
    if (ds && ds.isInitialized) await ds.destroy();
    await app.close();
  });

  it('owner can login and perform CRUD on tasks', async () => {
    const login = await request(server).post('/api/auth/login').send({ email: 'e2e-owner@example.com', password: 'password' });
    expect(login.status).toBe(201);
    const token = login.body.accessToken;
    expect(token).toBeDefined();

    // create task
    const create = await request(server).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'E2E Task', category: 'Work' });
    expect(create.status).toBe(201);
    const task = create.body;

    // list tasks
    const list = await request(server).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);

    // update task
    const upd = await request(server).put(`/api/tasks/${task.id}`).set('Authorization', `Bearer ${token}`).send({ title: 'E2E Task Updated' });
    expect(upd.status).toBe(200);

    // delete
    const del = await request(server).delete(`/api/tasks/${task.id}`).set('Authorization', `Bearer ${token}`);
    expect(del.status).toBe(200);
  });

  it('viewer cannot create tasks', async () => {
    const login = await request(server).post('/api/auth/login').send({ email: 'e2e-viewer@example.com', password: 'password' });
    expect(login.status).toBe(201);
    const token = login.body.accessToken;

    const create = await request(server).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Viewer Task', category: 'Work' });
    expect(create.status).toBe(403);
  });
});
