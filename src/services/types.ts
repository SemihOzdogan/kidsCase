import type childrenMock from '@/mock-data/children.json';
import type homeMock from '@/mock-data/home.json';
import type notificationsMock from '@/mock-data/notifications.json';
import type operationsMock from '@/mock-data/operations.json';
import type permissionsMock from '@/mock-data/permissions.json';
import type promoMock from '@/mock-data/promo.json';
import type transactionsMock from '@/mock-data/transactions.json';
import type {
  OperationItem as AppOperationItem,
  OperationKind,
} from '@/constants/operations';

export type ChildrenData = typeof childrenMock;
export type ParentInfo = ChildrenData['parentInfo'];
export type RegisteredChild = ChildrenData['registeredChildren'][number];
export type CandidateChild = ChildrenData['availableToAddChildren'][number];
export type FamilyScenario = 'NO_CHILDREN' | 'WITH_CHILDREN';

/** Resolved onboarding copy for UI. */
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

/** Persisted/mock permissions document (codes + state, no display copy). */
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

/** Localized permissions payload for UI. */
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

/** Resolved promo slide for UI. */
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
  /** Localized category label for display. */
  category: string;
  /** Stable category code for filtering / analytics. */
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
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  createdAt?: string;
  formattedDate?: string;
  /** Missing/false = unread. */
  read?: boolean;
}
