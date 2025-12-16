"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskStatus = exports.TaskCategory = exports.Role = void 0;
var Role;
(function (Role) {
    Role["Owner"] = "Owner";
    Role["Admin"] = "Admin";
    Role["Viewer"] = "Viewer";
})(Role = exports.Role || (exports.Role = {}));
var TaskCategory;
(function (TaskCategory) {
    TaskCategory["Work"] = "Work";
    TaskCategory["Personal"] = "Personal";
    TaskCategory["Other"] = "Other";
})(TaskCategory = exports.TaskCategory || (exports.TaskCategory = {}));
var TaskStatus;
(function (TaskStatus) {
    TaskStatus["Todo"] = "Todo";
    TaskStatus["InProgress"] = "InProgress";
    TaskStatus["Done"] = "Done";
})(TaskStatus = exports.TaskStatus || (exports.TaskStatus = {}));
//# sourceMappingURL=enums.js.map