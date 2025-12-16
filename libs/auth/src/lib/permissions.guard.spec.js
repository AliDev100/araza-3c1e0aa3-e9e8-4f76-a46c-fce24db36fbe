"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const permissions_guard_1 = require("./permissions.guard");
const core_1 = require("@nestjs/core");
describe('PermissionsGuard', () => {
    let guard;
    let reflector;
    beforeEach(() => {
        reflector = new core_1.Reflector();
        guard = new permissions_guard_1.PermissionsGuard(reflector);
    });
    it('allows access when user has sufficient role', () => {
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['task.create']);
        const ctx = {
            getHandler: () => { },
            getClass: () => { },
            switchToHttp: () => ({ getRequest: () => ({ user: { role: 'Admin' } }) })
        };
        expect(guard.canActivate(ctx)).toBe(true);
    });
    it('denies access when user role insufficient', () => {
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['task.delete']);
        const ctx = {
            getHandler: () => { },
            getClass: () => { },
            switchToHttp: () => ({ getRequest: () => ({ user: { role: 'Viewer' } }) })
        };
        expect(guard.canActivate(ctx)).toBe(false);
    });
});
//# sourceMappingURL=permissions.guard.spec.js.map