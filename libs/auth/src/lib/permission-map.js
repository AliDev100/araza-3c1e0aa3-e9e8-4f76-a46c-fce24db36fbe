"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PERMISSION_MAP = void 0;
const data_1 = require("@secure-rbac/data");
// Central permission map: permission -> minimum role required
exports.PERMISSION_MAP = {
    'task.create': data_1.Role.Admin,
    'task.update': data_1.Role.Admin,
    'task.delete': data_1.Role.Admin,
    'task.reorder': data_1.Role.Admin,
    'task.view': data_1.Role.Viewer,
    'audit.view': data_1.Role.Owner
};
//# sourceMappingURL=permission-map.js.map