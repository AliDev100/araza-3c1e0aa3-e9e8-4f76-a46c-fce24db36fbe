import { Controller, Get, Post, Body, Request, ForbiddenException } from '@nestjs/common';
import { Public } from '@secure-rbac/auth';
import { UsersService } from './users.service';
import { Roles } from '@secure-rbac/auth';
import { Role } from '@secure-rbac/data';

class CreateAdminDto {
  email!: string;
  password!: string;
}

@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get('me')
  async me(@Request() req: any) {
    const u = await this.users.findById(req.user?.id);
    if (!u) return { user: null };
    return { id: u.id, email: u.email, role: u.role };
  }

  // Debug: list users (emails + roles) — public for dev convenience
  @Public()
  @Get('debug')
  async debug() {
    try {
      return await this.users.findAll();
    } catch (err) {
      console.error('UsersController.debug error', err);
      return [];
    }
  }

  // Owner can create Admin users within their org
  @Post('admin')
  @Roles(Role.Owner)
  async createAdmin(@Body() dto: CreateAdminDto, @Request() req: any) {
    const creator = await this.users.findById(req.user?.id);
    if (!creator) throw new ForbiddenException();
    const user = await this.users.create(dto.email, dto.password, Role.Admin as any, creator.organization as any);
    return { id: user.id, email: user.email, role: user.role };
  }
}
