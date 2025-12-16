import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards, Request } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto } from '@secure-rbac/data';
import { JwtAuthGuard, RolesGuard, PermissionsGuard, Roles, Permissions } from '@secure-rbac/auth';

@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('tasks')
export class TasksController {
  constructor(private svc: TasksService) {}

  @Post()
  @Permissions('task.create')
  async create(@Body() dto: CreateTaskDto, @Request() req: any) {
    return this.svc.create(dto, req.user);
  }

  @Get()
  @Permissions('task.view')
  async list(@Request() req: any) {
    return this.svc.list(req.user);
  }

  @Put(':id')
  @Permissions('task.update')
  async update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @Request() req: any) {
    return this.svc.update(id, dto, req.user);
  }

  @Delete(':id')
  @Permissions('task.delete')
  async delete(@Param('id') id: string, @Request() req: any) {
    return this.svc.delete(id, req.user);
  }
}
