import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './decorators';
import { roleAtLeast } from './roles';
import { Role } from '@secure-rbac/data';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {} 

  canActivate(context: ExecutionContext): boolean {
    // Get roles metadata defined on handler or controller
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass()
    ]);

    // If no roles are required, allow access
    if (!requiredRoles || requiredRoles.length === 0) return true;

    // Get the user from the request object
    const request = context.switchToHttp().getRequest();
    const user = request.user as { role: Role } | undefined;
    if (!user) return false;

    // Grant access if user role is at least one of the required roles
    for (const role of requiredRoles) {
      if (roleAtLeast(user.role, role)) return true;
    }

    return false;
  }
}
