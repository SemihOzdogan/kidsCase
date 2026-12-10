import type {
  PermissionsData,
  RawChildPermissions,
  RawParentPermissions,
  SubjectPermissions,
} from '@/shared/services/types';

export interface PermissionFieldPatch {
  id: string;
  isEnabled: boolean;
  limitValue?: string;
}

export interface PermissionUpdatePayload {
  permissions: PermissionFieldPatch[];
  masterToggles?: { id: string; isEnabled: boolean }[];
}

export interface PermissionsState {
  data: PermissionsData;
}

export interface PermissionsActions {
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
}

export type PermissionsStore = PermissionsState & PermissionsActions;

export type {
  PermissionsData,
  RawChildPermissions,
  RawParentPermissions,
  SubjectPermissions,
};
