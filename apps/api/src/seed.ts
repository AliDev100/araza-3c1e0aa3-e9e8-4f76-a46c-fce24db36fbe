import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from './entities/user.entity';
import { Organization } from './entities/organization.entity';
import { Task } from './entities/task.entity';
import { AuditLog } from './entities/audit-log.entity';
import { Role, TaskCategory, TaskStatus } from '@secure-rbac/data';
import * as bcrypt from 'bcrypt';

async function run() {
  const ds = new DataSource({
    type: 'sqlite',
    database: process.env.SQLITE_DB || 'apps/api/var/db.sqlite',
    entities: [User, Organization, Task, AuditLog],
    synchronize: true,
  });
  await ds.initialize();
  const orgRepo = ds.getRepository(Organization);
  const userRepo = ds.getRepository(User);
  const taskRepo = ds.getRepository(Task);

  const org = orgRepo.create({ name: 'Default Org' });
  await orgRepo.save(org);

  const owner = userRepo.create({ email: 'owner@gmail.com', passwordHash: await bcrypt.hash('password123', 10), role: Role.Owner, organization: org });
  await userRepo.save(owner);
  const admin = userRepo.create({ email: 'admin@gmail.com', passwordHash: await bcrypt.hash('password123', 10), role: Role.Admin, organization: org });
  await userRepo.save(admin);
  const viewer = userRepo.create({ email: 'viewer@gmail.com', passwordHash: await bcrypt.hash('password123', 10), role: Role.Viewer, organization: org });
  await userRepo.save(viewer);

  const t1 = taskRepo.create({ title: 'Sample Task', description: 'Seeded task', category: TaskCategory.Work, status: TaskStatus.Todo, organization: org, createdBy: owner });
  await taskRepo.save(t1);

  console.log('Seeded');
  await ds.destroy();
}

run().catch(console.error);
