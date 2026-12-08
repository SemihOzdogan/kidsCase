import type { PermissionsStore } from './types';

export const selectPermissionsData = (s: PermissionsStore) => s.data;

export const selectDefaultMonthlyLimit = (s: PermissionsStore) =>
  s.getDefaultMonthlyLimit();

export const selectChildPermissions =
  (childId: string) => (s: PermissionsStore) =>
    s.data.permissionsByChild[
      childId as keyof typeof s.data.permissionsByChild
    ] ?? null;
