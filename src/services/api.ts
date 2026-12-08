import { apiClient, artificialDelay } from './apiClient';
import { registerChild as registerChildInStore } from './childrenStore';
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
  const children = await getRegisteredChildren();
  return children.find(child => child.id === childId) ?? null;
}

export async function getAvailableToAddChildren(): Promise<CandidateChild[]> {
  const data = await fetchChildrenData();
  return data.availableToAddChildren;
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Matches GSM + TCKN against mock candidates and returns the verification payload.
 */
export async function verifyFamilyMember(input: {
  gsm: string;
  tckn: string;
}): Promise<CandidateChild | null> {
  await artificialDelay();
  const gsm = digitsOnly(input.gsm);
  const tckn = digitsOnly(input.tckn);
  const candidates = await getAvailableToAddChildren();
  return (
    candidates.find(candidate => {
      const candidateGsm = digitsOnly(String(candidate.gsm ?? ''));
      const candidateTckn = digitsOnly(
        String(candidate.identityNumber ?? candidate.maskedIdentityNumber),
      );
      return candidateGsm === gsm && candidateTckn === tckn;
    }) ?? null
  );
}

/** Registers a SUCCESS candidate and enables the WITH_CHILDREN family scenario. */
export async function registerChild(
  candidateId: string,
): Promise<RegisteredChild | null> {
  await artificialDelay();
  return registerChildInStore(candidateId);
}

export async function getChildDetailMeta(): Promise<ChildDetailMeta> {
  const { data } = await apiClient.get<ChildDetailMeta>('/child-detail');
  return data;
}

// ── Transactions ────────────────────────────────────────────────────

function formatTransactionDateTime(iso: string): string {
  const day = iso.slice(0, 10);
  const time = iso.slice(11, 16);
  const [year, month, date] = day.split('-');
  return `${date}.${month}.${year} - ${time}`;
}

function mapTransactionItem(
  item: {
    id: string;
    title: string;
    category: string;
    status: string;
    amount: number;
    date: string;
    icon?: string;
    categoryIcon?: string;
    formattedDate?: string;
  },
  childId?: string,
): NormalizedTransaction {
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    childId,
    status: item.status,
    day: item.date.slice(0, 10),
    time: item.date.slice(11, 16),
    amountInKurus: Math.round(item.amount * 100),
    icon: item.icon ?? item.categoryIcon,
    formattedDateTime:
      item.formattedDate ?? formatTransactionDateTime(item.date),
  };
}

function normalizeParentTransactions(
  data: TransactionsData,
): NormalizedTransaction[] {
  const parentItems =
    'parentTransactions' in data && Array.isArray(data.parentTransactions)
      ? data.parentTransactions
      : [];

  if (parentItems.length > 0) {
    return parentItems
      .map(item => mapTransactionItem(item))
      .sort((left, right) =>
        `${right.day}T${right.time}`.localeCompare(`${left.day}T${left.time}`),
      );
  }

  return Object.values(data.transactionsByChild)
    .flatMap(group =>
      group.items.map(item => mapTransactionItem(item, group.childId)),
    )
    .sort((left, right) =>
      `${right.day}T${right.time}`.localeCompare(`${left.day}T${left.time}`),
    );
}

export async function getTransactions(): Promise<NormalizedTransaction[]> {
  const { data } = await apiClient.get<TransactionsData>('/transactions');
  return normalizeParentTransactions(data);
}

function normalizeAllTransactions(
  data: TransactionsData,
): NormalizedTransaction[] {
  const parent = normalizeParentTransactions(data);
  const byChild = Object.values(data.transactionsByChild).flatMap(group =>
    group.items.map(item => mapTransactionItem(item, group.childId)),
  );

  const seen = new Set<string>();
  const merged: NormalizedTransaction[] = [];
  for (const item of [...parent, ...byChild]) {
    if (seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    merged.push(item);
  }
  return merged;
}

export async function getTransactionById(
  transactionId: string,
): Promise<NormalizedTransaction | null> {
  const { data } = await apiClient.get<TransactionsData>('/transactions');
  return (
    normalizeAllTransactions(data).find(item => item.id === transactionId) ??
    null
  );
}

export async function getChildTransactions(
  childId: string,
): Promise<ChildTransactionsGroup | null> {
  const { data } = await apiClient.get<TransactionsData>('/transactions');
  const group =
    data.transactionsByChild[
      childId as keyof TransactionsData['transactionsByChild']
    ];
  if (group) {
    return group;
  }

  // Newly registered children start with the empty transactions template.
  const emptyTemplate = data.transactionsByChild.chd_102;
  if (!emptyTemplate) {
    return null;
  }
  return {
    ...emptyTemplate,
    childId,
  };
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
  if (permissions) {
    return permissions;
  }

  // Newly registered children reuse the chd_101 template in mock mode.
  const template = data.permissionsByChild.chd_101;
  if (!template) {
    return null;
  }
  return {
    ...template,
    childId,
  };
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
