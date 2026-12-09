import type {
  ChildPermissions,
  ParentPermissions,
  PermissionsData,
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
  getChildPermissions: (childId: string) => ChildPermissions;
  getParentPermissions: (parentId: string) => ParentPermissions;
  updateChildPermissions: (
    childId: string,
    payload: PermissionUpdatePayload,
  ) => ChildPermissions;
  updateParentPermissions: (
    parentId: string,
    payload: PermissionUpdatePayload,
  ) => ParentPermissions;
  resetPermissionsState: () => Promise<void>;
};

export type PermissionsStore = PermissionsState & PermissionsActions;

export type {
  ChildPermissions,
  ParentPermissions,
  PermissionsData,
  SubjectPermissions,
};
