import { apiClient } from './apiClient';
import type {
  CandidateChild,
  ChildDetailMeta,
  ChildPermissions,
  ChildrenData,
  ChildTransactionsGroup,
  FamilyScenario,
  HomeData,
  NormalizedTransaction,
  NotificationsData,
  NotificationItem,
  OnboardingData,
  OperationItem,
  OperationsData,
  ParentInfo,
  PermissionsData,
  PromoData,
  PromoSlide,
  RegisteredChild,
  TransactionsData,
} from './types';

type TransactionsMeta = {
  filterTypes: string[];
};

// ── Family / children ───────────────────────────────────────────────

async function fetchChildrenData(): Promise<ChildrenData> {
  const { data } = await apiClient.get<ChildrenData>('/children');
  return data;
}

export async function getParentInfo(): Promise<ParentInfo> {
  const data = await fetchChildrenData();
  return data.parentInfo;
}

export async function getFamilyScenario(): Promise<FamilyScenario> {
  const data = await fetchChildrenData();
  return (data.activeScenario as FamilyScenario | undefined) ?? 'WITH_CHILDREN';
}

export async function getRegisteredChildren(): Promise<RegisteredChild[]> {
  const data = await fetchChildrenData();
  const scenario =
    (data.activeScenario as FamilyScenario | undefined) ?? 'WITH_CHILDREN';
  if (scenario === 'NO_CHILDREN') {
    return [];
  }
  return data.registeredChildren;
}

export async function hasRegisteredChildren(): Promise<boolean> {
  const children = await getRegisteredChildren();
  return children.length > 0;
}

export async function canAddMoreChildren(): Promise<boolean> {
  const data = await fetchChildrenData();
  const children = await getRegisteredChildren();
  return children.length < data.parentInfo.maxAllowedChildren;
}

export async function getChildById(
  childId: string,
): Promise<RegisteredChild | null> {
  const data = await fetchChildrenData();
  return data.registeredChildren.find(child => child.id === childId) ?? null;
}

export async function getAvailableToAddChildren(): Promise<CandidateChild[]> {
  const data = await fetchChildrenData();
  return data.availableToAddChildren;
}

export async function getChildDetailMeta(): Promise<ChildDetailMeta> {
  const { data } = await apiClient.get<ChildDetailMeta>('/child-detail');
  return data;
}

// ── Transactions ────────────────────────────────────────────────────

function normalizeTransactions(
  data: TransactionsData,
): NormalizedTransaction[] {
  return Object.values(data.transactionsByChild)
    .flatMap(group =>
      group.items.map(item => ({
        ...item,
        childId: group.childId,
      })),
    )
    .map(item => ({
      id: item.id,
      title: item.title,
      category: item.category,
      childId: item.childId,
      status: item.status,
      day: item.date.slice(0, 10),
      time: item.date.slice(11, 16),
      amountInKurus: Math.round(item.amount * 100),
    }))
    .sort((left, right) =>
      `${right.day}T${right.time}`.localeCompare(`${left.day}T${left.time}`),
    );
}

export async function getTransactions(): Promise<NormalizedTransaction[]> {
  const { data } = await apiClient.get<TransactionsData>('/transactions');
  return normalizeTransactions(data);
}

export async function getTransactionById(
  transactionId: string,
): Promise<NormalizedTransaction | null> {
  const transactions = await getTransactions();
  return transactions.find(item => item.id === transactionId) ?? null;
}

export async function getChildTransactions(
  childId: string,
): Promise<ChildTransactionsGroup | null> {
  const { data } = await apiClient.get<TransactionsData>('/transactions');
  const group =
    data.transactionsByChild[
      childId as keyof TransactionsData['transactionsByChild']
    ];
  return group ?? null;
}

export async function getTransactionFilterTypes(): Promise<string[]> {
  const { data } = await apiClient.get<TransactionsMeta>('/transactions-meta');
  return data.filterTypes;
}

// ── Permissions ─────────────────────────────────────────────────────

export async function getPermissionsData(): Promise<PermissionsData> {
  const { data } = await apiClient.get<PermissionsData>('/permissions');
  return data;
}

export async function getPermissionsByChildId(
  childId: string,
): Promise<ChildPermissions | null> {
  const data = await getPermissionsData();
  const permissions =
    data.permissionsByChild[
      childId as keyof PermissionsData['permissionsByChild']
    ];
  return permissions ?? null;
}

// ── Content / UI payloads ───────────────────────────────────────────

export async function getOnboarding(): Promise<OnboardingData> {
  const { data } = await apiClient.get<OnboardingData>('/onboarding');
  return data;
}

export async function getNotifications(): Promise<NotificationItem[]> {
  const { data } = await apiClient.get<NotificationsData>('/notifications');
  return data.notifications as NotificationItem[];
}

export async function getPromoSlides(): Promise<PromoSlide[]> {
  const { data } = await apiClient.get<PromoData>('/promo');
  return data.slides;
}

export async function getOperations(): Promise<OperationItem[]> {
  const { data } = await apiClient.get<OperationsData>('/operations');
  return data.items;
}

export async function getHomeQuickActions(): Promise<HomeData['quickActions']> {
  const { data } = await apiClient.get<HomeData>('/home');
  return data.quickActions;
}
