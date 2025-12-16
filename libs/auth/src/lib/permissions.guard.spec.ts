import { PermissionsGuard } from './permissions.guard';
import { Reflector } from '@nestjs/core';

describe('PermissionsGuard', () => {
  let guard: PermissionsGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new PermissionsGuard(reflector);
  });

  it('allows access when user has sufficient role', () => {
    jest.spyOn(reflector, 'getAllAndOverride' as any).mockReturnValue(['task.create']);
    const ctx: any = {
      getHandler: () => {},
      getClass: () => {},
      switchToHttp: () => ({ getRequest: () => ({ user: { role: 'Admin' } }) })
    };
    expect(guard.canActivate(ctx as any)).toBe(true);
  });

  it('denies access when user role insufficient', () => {
    jest.spyOn(reflector, 'getAllAndOverride' as any).mockReturnValue(['task.delete']);
    const ctx: any = {
      getHandler: () => {},
      getClass: () => {},
      switchToHttp: () => ({ getRequest: () => ({ user: { role: 'Viewer' } }) })
    };
    expect(guard.canActivate(ctx as any)).toBe(false);
  });
});
