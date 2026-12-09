import type {
  PermissionSegmentTab,
  SubjectPermissions,
} from '../../services';

export type TabId = PermissionSegmentTab['id'];

export type PermissionItem = {
  id: string;
  title: string;
  description?: string;
  isEnabled: boolean;
  dependsOn?: string;
  limitLabel?: string;
  limitValue?: string;
};

export type CardSummary = {
  cardId: string;
  cardName: string;
  maskedNumber: string;
  formattedAmount?: string;
  activePermissionId?: string;
};

export type SpendingLimit = {
  id: string;
  limitLabel: string;
  limitValue?: string;
};

export type MasterToggle = {
  id: string;
  title: string;
  description?: string;
  isEnabled: boolean;
};

export type PermissionsTabNode = SubjectPermissions['tabs'][number];

export type PermissionsTabProps = {
  tab: PermissionsTabNode;
  enabledMap: Record<string, boolean>;
  committedEnabled: Record<string, boolean>;
  limits: Record<string, string>;
  defaultMonthlyLimit: string;
  saving: boolean;
  onToggle: (id: string, next: boolean) => void;
  onLimitChange: (id: string, value: string) => void;
};
