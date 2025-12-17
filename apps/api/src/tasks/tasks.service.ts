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
    console.log('[TasksService.create] user:', user?.id, 'orgId:', user?.organization?.id, 'role:', user?.role);
    // Ensure we use entities loaded by this connection's managers to avoid cross-connection objects
    const orgId = (user as any).organization?.id || (user as any).orgId;
    const orgEntity = await this.orgRepo.findOne({ where: { id: orgId } });
    const userEntity = await this.repo.manager.getRepository(User).findOne({ where: { id: user.id }, relations: ['organization'] });
    console.log('[TasksService.create] resolved entities:', !!orgEntity, !!userEntity);
    const task = this.repo.create({
      title: dto.title,
      description: dto.description,
      category: dto.category,
      status: 'Todo',
      organization: orgEntity as any,
      createdBy: userEntity as any,
    } as any);
    console.log('[TasksService.create] task to save:', task);
    let saved: any;
    try {
      saved = await this.repo.save(task);
    } catch (err) {
      console.error('[TasksService.create] save error:', err);
      throw err;
    }
    await this.auditRepo.save({ userId: user.id, action: 'create', resource: 'task', resourceId: (saved as any).id } as any);
    return saved;
  }

  async list(user: User) {
    // viewers and admins can see tasks in their organization only
    const orgId = (user as any).organization?.id || (user as any).orgId;
    return this.repo.find({ where: { organization: { id: orgId } }, relations: ['createdBy'] });
  }

  async update(id: string, dto: UpdateTaskDto, user: User) {
    const task = await this.repo.findOne({ where: { id }, relations: ['organization', 'createdBy'] });
    if (!task) throw new NotFoundException();
    if (user.role === Role.Viewer) throw new ForbiddenException();
    if (task.organization.id !== ((user as any).organization?.id || (user as any).orgId)) throw new ForbiddenException();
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
    if (task.organization.id !== ((user as any).organization?.id || (user as any).orgId)) throw new ForbiddenException();
    await this.repo.remove(task);
    await this.auditRepo.save({ userId: user.id, action: 'delete', resource: 'task', resourceId: id } as any);
    return { success: true };
  }

  async reorder(ids: string[], user: User) {
    if (user.role === Role.Viewer) throw new ForbiddenException();
    // only allow reordering within the same organization
    const orgId = (user as any).organization?.id || (user as any).orgId;
    const tasks = await this.repo.find({ where: { organization: { id: orgId } } });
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
