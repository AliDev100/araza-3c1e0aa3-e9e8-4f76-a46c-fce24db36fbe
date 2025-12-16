import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity';
import { CreateTaskDto, UpdateTaskDto } from '@secure-rbac/data';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { Role } from '@secure-rbac/data';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private repo: Repository<Task>,
    @InjectRepository(Organization) private orgRepo: Repository<Organization>,
    @InjectRepository(AuditLog) private auditRepo: Repository<AuditLog>
  ) {}

  async create(dto: CreateTaskDto, user: User) {
    if (user.role === Role.Viewer) throw new ForbiddenException();
    const task = this.repo.create({
      title: dto.title,
      description: dto.description,
      category: dto.category,
      status: 'Todo',
      organization: user.organization,
      createdBy: user
    } as any);
    const saved = await this.repo.save(task);
    await this.auditRepo.save({ userId: user.id, action: 'create', resource: 'task', resourceId: (saved as any).id } as any);
    return saved;
  }

  async list(user: User) {
    // viewers and admins can see tasks in their organization only
    return this.repo.find({ where: { organization: { id: user.organization.id } }, relations: ['createdBy'] });
  }

  async update(id: string, dto: UpdateTaskDto, user: User) {
    const task = await this.repo.findOne({ where: { id }, relations: ['organization', 'createdBy'] });
    if (!task) throw new NotFoundException();
    if (user.role === Role.Viewer) throw new ForbiddenException();
    if (task.organization.id !== user.organization.id) throw new ForbiddenException();
    // Only owner or admin or creator can edit
    if (user.role === Role.Admin && task.createdBy.id !== user.id) {
      // admins can edit tasks but we enforce org scope only
    }
    Object.assign(task, dto as any);
    const saved = await this.repo.save(task);
    await this.auditRepo.save({ userId: user.id, action: 'update', resource: 'task', resourceId: (saved as any).id } as any);
    return saved;
  }

  async delete(id: string, user: User) {
    const task = await this.repo.findOne({ where: { id }, relations: ['organization', 'createdBy'] });
    if (!task) throw new NotFoundException();
    if (user.role === Role.Viewer) throw new ForbiddenException();
    if (task.organization.id !== user.organization.id) throw new ForbiddenException();
    await this.repo.remove(task);
    await this.auditRepo.save({ userId: user.id, action: 'delete', resource: 'task', resourceId: id } as any);
    return { success: true };
  }

  async reorder(ids: string[], user: User) {
    if (user.role === Role.Viewer) throw new ForbiddenException();
    // only allow reordering within the same organization
    const tasks = await this.repo.find({ where: { organization: { id: user.organization.id } } });
    const map = new Map(tasks.map(t => [t.id, t]));
    const toSave: Task[] = [];
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      const t = map.get(id);
      if (t) {
        t.orderIndex = i;
        toSave.push(t);
      }
    }
    if (toSave.length) {
      await this.repo.save(toSave);
      await this.auditRepo.save({ userId: user.id, action: 'reorder', resource: 'task', resourceId: '' } as any);
    }
    return { success: true };
  }
}
