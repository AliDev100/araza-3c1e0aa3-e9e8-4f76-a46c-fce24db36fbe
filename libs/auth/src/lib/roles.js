"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roleAtLeast = exports.ROLE_HIERARCHY = void 0;
const data_1 = require("@secure-rbac/data");
exports.ROLE_HIERARCHY = {
    [data_1.Role.Viewer]: 0,
    [data_1.Role.Admin]: 1,
    [data_1.Role.Owner]: 2,
};
function roleAtLeast(userRole, required) {
    return exports.ROLE_HIERARCHY[userRole] >= exports.ROLE_HIERARCHY[required];
}
exports.roleAtLeast = roleAtLeast;
//# sourceMappingURL=roles.js.map