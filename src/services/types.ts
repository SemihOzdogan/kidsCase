import type childrenMock from '../mock-data/children.json';
import type childDetailMock from '../mock-data/childDetail.json';
import type homeMock from '../mock-data/home.json';
import type parentDetailMock from '../mock-data/parentDetail.json';
import type notificationsMock from '../mock-data/notifications.json';
import type onboardingMock from '../mock-data/onboarding.json';
import type operationsMock from '../mock-data/operations.json';
import type permissionsMock from '../mock-data/permissions.json';
import type promoMock from '../mock-data/promo.json';
import type transactionsMock from '../mock-data/transactions.json';

export type ChildrenData = typeof childrenMock;
export type ParentInfo = ChildrenData['parentInfo'];
export type RegisteredChild = ChildrenData['registeredChildren'][number];
export type CandidateChild = ChildrenData['availableToAddChildren'][number];
export type FamilyScenario = 'NO_CHILDREN' | 'WITH_CHILDREN';

export type OnboardingData = typeof onboardingMock;
export type NotificationsData = typeof notificationsMock;
export type TransactionsData = typeof transactionsMock;
export type ChildTransactionsGroup =
  TransactionsData['transactionsByChild'][keyof TransactionsData['transactionsByChild']];
export type PermissionsData = typeof permissionsMock;
export type ChildPermissions =
  PermissionsData['permissionsByChild'][keyof PermissionsData['permissionsByChild']];
export type ParentPermissions =
  PermissionsData['permissionsByParent'][keyof PermissionsData['permissionsByParent']];
export type SubjectPermissions = ChildPermissions | ParentPermissions;
export type PermissionSegmentTab = PermissionsData['segmentTabs'][number];
export type PromoData = typeof promoMock;
export type PromoSlide = PromoData['slides'][number];
export type OperationsData = typeof operationsMock;
export type OperationItem = OperationsData['items'][number];
export type OperationKind = OperationItem['kind'];
export type HomeData = typeof homeMock;
export type ChildDetailMeta = typeof childDetailMock;
export type ParentDetailMeta = typeof parentDetailMock;

export type TransactionDetailRow = {
  label: string;
  value: string;
  emphasize?: boolean;
};

export type NormalizedTransaction = {
  id: string;
  title: string;
  category: string;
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
  /** When set, Home “Hesap Hareketlerim” uses this Figma order instead of date sort. */
  homePreviewOrder?: number;
};

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  createdAt?: string;
  formattedDate?: string;
  /** Missing/false = unread. */
  read?: boolean;
};
