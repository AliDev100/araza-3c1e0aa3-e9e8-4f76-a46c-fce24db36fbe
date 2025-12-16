import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './decorators';
import { roleAtLeast } from './roles';
import { Role } from '@secure-rbac/data';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass()
    ]);
    if (!required || required.length === 0) return true;
    const req = context.switchToHttp().getRequest();
    const user = req.user as { role: Role } | undefined;
    if (!user) return false;
    // allow if user role is at least the highest required role
    // compute the minimal required role (highest in hierarchy)
    // we grant access if user role level >= any required role
    for (const r of required) {
      if (roleAtLeast(user.role, r)) return true;
    }
    return false;
  }
}
