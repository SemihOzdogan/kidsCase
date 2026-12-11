import type childrenMock from '@/shared/mock-data/children.json';
import type homeMock from '@/shared/mock-data/home.json';
import type notificationsMock from '@/shared/mock-data/notifications.json';
import type operationsMock from '@/shared/mock-data/operations.json';
import type permissionsMock from '@/shared/mock-data/permissions.json';
import type promoMock from '@/shared/mock-data/promo.json';
import type transactionsMock from '@/shared/mock-data/transactions.json';
import type {
  OperationItem as AppOperationItem,
  OperationKind,
} from '@/shared/constants/operations';

export type ChildrenData = typeof childrenMock;
export type ParentInfo = ChildrenData['parentInfo'];
export type RegisteredChild = ChildrenData['registeredChildren'][number];
export type CandidateChild = ChildrenData['availableToAddChildren'][number];
export type FamilyScenario = 'NO_CHILDREN' | 'WITH_CHILDREN';

export interface OnboardingData {
  tabs: Array<{
    id: 'family' | 'shield';
    title: string;
    description: string;
    illustrationKey: string;
  }>;
  emptyState: {
    title: string;
    description: string;
  };
  ctaText: string;
}

export type NotificationsData = typeof notificationsMock;
export type TransactionsData = typeof transactionsMock;
export type ChildTransactionsGroup =
  TransactionsData['transactionsByChild'][keyof TransactionsData['transactionsByChild']];

export interface PendingSpendApprovalChild {
  childId: string;
  childName: string;
  count: number;
  amount: number;
}

export interface PendingSpendApprovalsSummary {
  totalCount: number;
  totalAmount: number;
  children: PendingSpendApprovalChild[];
  primaryChildId: string | null;
  primaryChildName: string | null;
}

export interface PendingSpendApprovalItem {
  id: string;
  title: string;
  childId: string;
  childName: string;
  approvalNote?: string;
  amountInKurus: number;
  formattedDateTime: string;
  icon?: string;
  day: string;
  time: string;
}

export type PermissionsData = typeof permissionsMock;
export type RawChildPermissions =
  PermissionsData['permissionsByChild'][keyof PermissionsData['permissionsByChild']];
export type RawParentPermissions =
  PermissionsData['permissionsByParent'][keyof PermissionsData['permissionsByParent']];

export interface LocalizedPermissionItem {
  id: string;
  title: string;
  isEnabled: boolean;
  description?: string;
  dependsOn?: string;
  limitLabel?: string;
  limitValue?: string;
  requiresConfirmationOnEnable?: boolean;
  confirmationWarning?: string;
  requiresConfirmationOnDisable?: boolean;
  confirmationWarningOnDisable?: string;
}

export interface LocalizedPermissionsTab {
  tabId: string;
  tabTitle: string;
  limitSectionTitle?: string;
  masterToggle?: {
    id: string;
    title: string;
    isEnabled: boolean;
    description?: string;
  };
  cardSummary?: {
    cardId: string;
    cardName: string;
    maskedNumber: string;
    formattedAmount?: string;
    activePermissionId?: string;
  };
  spendingLimit?: {
    id: string;
    limitLabel: string;
    limitValue?: string;
  };
  permissions: LocalizedPermissionItem[];
}

export interface LocalizedPermissionNotifications {
  saveSuccessToast: {
    type: 'SUCCESS';
    title: string;
    message: string;
  };
  saveConfirmationModal: {
    title: string;
    description: string;
    confirmButtonText: string;
    cancelButtonText: string;
  };
}

export interface ChildPermissions {
  childId: string;
  lastUpdatedAt: string;
  tabs: LocalizedPermissionsTab[];
  notifications: LocalizedPermissionNotifications;
}

export interface ParentPermissions {
  parentId: string;
  lastUpdatedAt: string;
  tabs: LocalizedPermissionsTab[];
  notifications: LocalizedPermissionNotifications;
}

export type SubjectPermissions = ChildPermissions | ParentPermissions;
export type PermissionSegmentTab = PermissionsData['segmentTabs'][number];

export type PromoData = typeof promoMock;

export interface PromoSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
}

export type OperationsData = typeof operationsMock;
export type OperationItem = AppOperationItem;
export type { OperationKind };
export type HomeData = typeof homeMock;

export interface DetailAction {
  key: string;
  label: string;
}

export interface ChildDetailMeta {
  accountActions: DetailAction[];
  financialActions: DetailAction[];
}

export interface ParentDetailMeta {
  accountActions: DetailAction[];
  financialActions: DetailAction[];
}

export interface TransactionDetailRow {
  label: string;
  value: string;
  emphasize?: boolean;
}

export interface NormalizedTransaction {
  id: string;
  title: string;
  category: string;
  categoryCode?: string;
  childId?: string;
  status: string;
  day: string;
  time: string;
  amountInKurus: number;
  feeInKurus: number;
  totalInKurus: number;
  icon?: string;
  formattedDateTime?: string;
  channel?: string;
  headline?: string;
  subheadline?: string;
  detailRows: TransactionDetailRow[];
  formattedTotal?: string;
  requiresParentAction?: boolean;
  approvalNote?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  createdAt?: string;
  formattedDate?: string;
  read?: boolean;
}
