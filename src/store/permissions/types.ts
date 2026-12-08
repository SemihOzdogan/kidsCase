import type {
  ChildPermissions,
  PermissionsData,
} from '../../services/types';

export type PermissionFieldPatch = {
  id: string;
  isEnabled: boolean;
  limitValue?: string;
};

export type PermissionUpdatePayload = {
  permissions: PermissionFieldPatch[];
  masterToggles?: { id: string; isEnabled: boolean }[];
};

export type PermissionsState = {
  data: PermissionsData;
};

export type PermissionsActions = {
  getPermissionsData: () => PermissionsData;
  getDefaultMonthlyLimit: () => string;
  getChildPermissions: (childId: string) => ChildPermissions;
  updateChildPermissions: (
    childId: string,
    payload: PermissionUpdatePayload,
  ) => ChildPermissions;
  resetPermissionsState: () => Promise<void>;
};

export type PermissionsStore = PermissionsState & PermissionsActions;

export type { ChildPermissions, PermissionsData };
