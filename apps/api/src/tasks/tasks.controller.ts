import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards, Request } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { UsersService } from '../users/users.service';
import { CreateTaskDto, UpdateTaskDto } from '@secure-rbac/data';
import { JwtAuthGuard, RolesGuard, PermissionsGuard, Roles, Permissions } from '@secure-rbac/auth';

@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('tasks')
export class TasksController {
  constructor(private svc: TasksService, private users: UsersService) {}

  @Post()
  @Permissions('task.create')
  async create(@Body() dto: CreateTaskDto, @Request() req: any) {
    const user = await this.users.findById(req.user.id);
    return this.svc.create(dto, user as any);
  }

  @Get()
  @Permissions('task.view')
  async list(@Request() req: any) {
    const user = await this.users.findById(req.user.id);
    return this.svc.list(user as any);
  }

  @Put(':id')
  @Permissions('task.update')
  async update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @Request() req: any) {
    const user = await this.users.findById(req.user.id);
    return this.svc.update(id, dto, user as any);
  }

  @Delete(':id')
  @Permissions('task.delete')
  async delete(@Param('id') id: string, @Request() req: any) {
    const user = await this.users.findById(req.user.id);
    return this.svc.delete(id, user as any);
  }

  @Post('reorder')
  @Permissions('task.reorder')
  async reorder(@Body('ids') ids: string[], @Request() req: any) {
    const user = await this.users.findById(req.user.id);
    return this.svc.reorder(ids || [], user as any);
  }
}
