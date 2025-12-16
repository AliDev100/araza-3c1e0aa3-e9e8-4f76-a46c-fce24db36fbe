import { roleAtLeast } from './roles';
import { Role } from '@secure-rbac/data';

describe('roleAtLeast', () => {
  it('should allow Owner >= Admin and Viewer', () => {
    expect(roleAtLeast(Role.Owner, Role.Admin)).toBe(true);
    expect(roleAtLeast(Role.Owner, Role.Viewer)).toBe(true);
  });

  it('should allow Admin >= Viewer but not Owner', () => {
    expect(roleAtLeast(Role.Admin, Role.Viewer)).toBe(true);
    expect(roleAtLeast(Role.Admin, Role.Owner)).toBe(false);
  });

  it('should allow Viewer only for Viewer', () => {
    expect(roleAtLeast(Role.Viewer, Role.Viewer)).toBe(true);
    expect(roleAtLeast(Role.Viewer, Role.Admin)).toBe(false);
  });
});
