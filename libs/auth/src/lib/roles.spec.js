"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const roles_1 = require("./roles");
const data_1 = require("@secure-rbac/data");
describe('roleAtLeast', () => {
    it('should allow Owner >= Admin and Viewer', () => {
        expect((0, roles_1.roleAtLeast)(data_1.Role.Owner, data_1.Role.Admin)).toBe(true);
        expect((0, roles_1.roleAtLeast)(data_1.Role.Owner, data_1.Role.Viewer)).toBe(true);
    });
    it('should allow Admin >= Viewer but not Owner', () => {
        expect((0, roles_1.roleAtLeast)(data_1.Role.Admin, data_1.Role.Viewer)).toBe(true);
        expect((0, roles_1.roleAtLeast)(data_1.Role.Admin, data_1.Role.Owner)).toBe(false);
    });
    it('should allow Viewer only for Viewer', () => {
        expect((0, roles_1.roleAtLeast)(data_1.Role.Viewer, data_1.Role.Viewer)).toBe(true);
        expect((0, roles_1.roleAtLeast)(data_1.Role.Viewer, data_1.Role.Admin)).toBe(false);
    });
});
//# sourceMappingURL=roles.spec.js.map