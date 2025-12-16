import { Role } from '@secure-rbac/data';

// Central permission map: permission -> minimum role required
export const PERMISSION_MAP: Record<string, Role> = {
  'task.create': Role.Admin,
  'task.update': Role.Admin,
  'task.delete': Role.Admin,
  'task.reorder': Role.Admin,
  'task.view': Role.Viewer,
  'audit.view': Role.Owner
};
