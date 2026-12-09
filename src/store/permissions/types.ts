import type {
  PermissionsData,
  RawChildPermissions,
  RawParentPermissions,
  SubjectPermissions,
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
  getChildPermissions: (childId: string) => RawChildPermissions;
  getParentPermissions: (parentId: string) => RawParentPermissions;
  updateChildPermissions: (
    childId: string,
    payload: PermissionUpdatePayload,
  ) => RawChildPermissions;
  updateParentPermissions: (
    parentId: string,
    payload: PermissionUpdatePayload,
  ) => RawParentPermissions;
  resetPermissionsState: () => Promise<void>;
};

export type PermissionsStore = PermissionsState & PermissionsActions;

export type {
  PermissionsData,
  RawChildPermissions,
  RawParentPermissions,
  SubjectPermissions,
};
