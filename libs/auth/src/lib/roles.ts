import { Role } from '@secure-rbac/data';

export const ROLE_HIERARCHY: Record<Role, number> = {
  [Role.Viewer]: 0,
  [Role.Admin]: 1,
  [Role.Owner]: 2,
};

export function roleAtLeast(userRole: Role, required: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[required];
}
