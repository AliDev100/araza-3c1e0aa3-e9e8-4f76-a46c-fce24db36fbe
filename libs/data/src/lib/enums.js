"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskStatus = exports.TaskCategory = exports.Role = void 0;
var Role;
(function (Role) {
    Role["Owner"] = "Owner";
    Role["Admin"] = "Admin";
    Role["Viewer"] = "Viewer";
})(Role || (exports.Role = Role = {}));
var TaskCategory;
(function (TaskCategory) {
    TaskCategory["Work"] = "Work";
    TaskCategory["Personal"] = "Personal";
    TaskCategory["Other"] = "Other";
})(TaskCategory || (exports.TaskCategory = TaskCategory = {}));
var TaskStatus;
(function (TaskStatus) {
    TaskStatus["Todo"] = "Todo";
    TaskStatus["InProgress"] = "InProgress";
    TaskStatus["Done"] = "Done";
})(TaskStatus || (exports.TaskStatus = TaskStatus = {}));
//# sourceMappingURL=enums.js.map