import { RolesGuard } from '@secure-rbac/auth';
import { Reflector } from '@nestjs/core';

describe('RolesGuard basic', () => {
  it('allows when no roles metadata', () => {
    const reflector = new Reflector();
    jest.spyOn(reflector, 'getAllAndOverride' as any).mockReturnValue(undefined);
    const guard = new RolesGuard(reflector as any);
    const ctx: any = {
      getHandler: () => {},
      getClass: () => {},
      switchToHttp: () => ({ getRequest: () => ({ user: { role: 'Viewer' } }) })
    };
    expect(guard.canActivate(ctx as any)).toBe(true);
  });
});
