import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from './permissions.decorator';
import { PERMISSION_MAP } from './permission-map';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass()
    ]);
    if (!required || required.length === 0) return true;
    const req = context.switchToHttp().getRequest();
    const user = req.user as { role?: string } | undefined;
    if (!user || !user.role) return false;
    for (const perm of required) {
      const minRole = PERMISSION_MAP[perm];
      if (!minRole) continue; // unknown permission -> deny-by-default in other layers
      // role names should match values in Role enum
      if (user.role === minRole) return true;
      // allow higher roles: Owner > Admin > Viewer
      if (user.role === 'Owner') return true;
      if (user.role === 'Admin' && (minRole === 'Viewer' || minRole === 'Admin')) return true;
    }
    return false;
  }
}
