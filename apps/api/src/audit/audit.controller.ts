import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../entities/audit-log.entity';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '@secure-rbac/auth';
import { Roles } from '@secure-rbac/auth';
import { Role } from '@secure-rbac/data';

@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('audit-log')
export class AuditController {
  constructor(@InjectRepository(AuditLog) private repo: Repository<AuditLog>) {}

  @Get()
  @Roles(Role.Owner)
  async list(@Request() req: any) {
    return this.repo.find({ order: { timestamp: 'DESC' } });
  }
}
