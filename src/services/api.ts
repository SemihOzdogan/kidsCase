import {
  useChildrenStore,
  useNotificationsStore,
  usePermissionsStore,
  type PermissionUpdatePayload,
} from '../store';
import { apiClient, artificialDelay } from './apiClient';
import type {
  CandidateChild,
  ChildDetailMeta,
  ChildPermissions,
  ChildrenData,
  ChildTransactionsGroup,
  FamilyScenario,
  HomeData,
  ParentDetailMeta,
  ParentPermissions,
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

export async function registerChild(
  candidateId: string,
): Promise<RegisteredChild | null> {
  await artificialDelay();
  const registered = useChildrenStore.getState().registerChild(candidateId);
  if (registered) {
    useNotificationsStore.getState().createNotification({
      title: 'Aile üyesi eklendi',
      body: `${registered.fullName} aile üyesi olarak eklendi.`,
    });
  }
  return registered;
}

export type CloseChildAccountBlockedReason =
  | 'NOT_FOUND'
  | 'ALREADY_CLOSED'
  | 'HAS_BALANCE'
  | 'HAS_BLOCKED_FUNDS';

export type CloseChildAccountResult =
  | { status: 'closed'; child: RegisteredChild }
  | {
      status: 'blocked';
      reason: CloseChildAccountBlockedReason;
      child: RegisteredChild | null;
      balance: number;
      blockedAmount: number;
    };

/** Banking rule: close only when ledger balance and blocked funds are zero. */
export function getChildAccountCloseBlockReason(
  child: RegisteredChild,
): Exclude<CloseChildAccountBlockedReason, 'NOT_FOUND'> | null {
  if (child.status === 'CLOSED') {
    return 'ALREADY_CLOSED';
  }
  if (child.account.balance > 0) {
    return 'HAS_BALANCE';
  }
  if (child.account.blockedAmount > 0) {
    return 'HAS_BLOCKED_FUNDS';
  }
  return null;
}

export async function closeChildAccount(
  childId: string,
): Promise<CloseChildAccountResult> {
  await artificialDelay();
  const child = await getChildById(childId);
  if (!child) {
    return {
      status: 'blocked',
      reason: 'NOT_FOUND',
      child: null,
      balance: 0,
      blockedAmount: 0,
    };
  }

  const blockReason = getChildAccountCloseBlockReason(child);
  if (blockReason) {
    return {
      status: 'blocked',
      reason: blockReason,
      child,
      balance: child.account.balance,
      blockedAmount: child.account.blockedAmount,
    };
  }

  const closed = useChildrenStore.getState().closeChildAccount(childId);
  if (!closed) {
    return {
      status: 'blocked',
      reason: 'NOT_FOUND',
      child: null,
      balance: 0,
      blockedAmount: 0,
    };
  }

  useNotificationsStore.getState().createNotification({
    title: 'Hesap kapatıldı',
    body: `${closed.fullName} hesabı kapatıldı. Aile üyeliği devam ediyor.`,
  });
  return { status: 'closed', child: closed };
}

export async function reopenChildAccount(
  childId: string,
): Promise<RegisteredChild | null> {
  await artificialDelay();
  const reopened = useChildrenStore.getState().reopenChildAccount(childId);
  if (reopened) {
    useNotificationsStore.getState().createNotification({
      title: 'Yeni hesap açıldı',
      body: `${reopened.fullName} için yeni hesap talebi alındı.`,
    });
  }
  return reopened;
}

export async function getChildDetailMeta(): Promise<ChildDetailMeta> {
  const { data } = await apiClient.get<ChildDetailMeta>('/child-detail');
  return data;
}

export async function getParentDetailMeta(): Promise<ParentDetailMeta> {
  const { data } = await apiClient.get<ParentDetailMeta>('/parent-detail');
  return data;
}

// ── Transactions ────────────────────────────────────────────────────

function formatTransactionDateTime(iso: string): string {
  const day = iso.slice(0, 10);
  const time = iso.slice(11, 16);
  const [year, month, date] = day.split('-');
  return `${date}.${month}.${year} - ${time}`;
}

function formatAbsoluteAmount(amount: number) {
  return `${Math.abs(amount).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

type RawTransactionItem = {
  id: string;
  title: string;
  category: string;
  status: string;
  amount: number;
  date: string;
  icon?: string;
  categoryIcon?: string;
  formattedDate?: string;
  channel?: string;
  fee?: number;
  homePreviewOrder?: number;
  detail?: {
    headline?: string;
    subheadline?: string;
    rows?: Array<{ label: string; value: string; emphasize?: boolean }>;
  };
};

function buildDefaultDetailRows(
  item: RawTransactionItem,
  formattedDateTime: string,
  fee: number,
) {
  const rows = [
    { label: 'İşlem Tipi', value: item.category },
    { label: 'İşlem Tarihi', value: formattedDateTime },
    { label: 'Kanal', value: item.channel ?? 'İnternet-Mobil' },
    { label: 'Tutar', value: formatAbsoluteAmount(item.amount) },
  ];
  if (fee > 0) {
    rows.push({ label: 'İşlem Ücreti', value: formatAbsoluteAmount(fee) });
  }
  rows.push({ label: 'Açıklama', value: '-' });
  return rows;
}

function mapTransactionItem(
  item: RawTransactionItem,
  childId?: string,
): NormalizedTransaction {
  const formattedDateTime =
    item.formattedDate ?? formatTransactionDateTime(item.date);
  const fee = item.fee ?? 0;
  const amountInKurus = Math.round(item.amount * 100);
  const feeInKurus = Math.round(fee * 100);
  const totalInKurus = Math.abs(amountInKurus) + feeInKurus;
  const detailRows =
    item.detail?.rows && item.detail.rows.length > 0
      ? item.detail.rows
      : buildDefaultDetailRows(item, formattedDateTime, fee);

  return {
    id: item.id,
    title: item.title,
    category: item.category,
    childId,
    status: item.status,
    day: item.date.slice(0, 10),
    time: item.date.slice(11, 16),
    amountInKurus,
    feeInKurus,
    totalInKurus,
    icon: item.icon ?? item.categoryIcon,
    formattedDateTime,
    channel: item.channel ?? 'İnternet-Mobil',
    headline: item.detail?.headline ?? item.title,
    subheadline: item.detail?.subheadline ?? item.category,
    detailRows,
    formattedTotal: formatAbsoluteAmount(totalInKurus / 100),
    homePreviewOrder: item.homePreviewOrder,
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
  await artificialDelay();
  return usePermissionsStore.getState().getPermissionsData();
}

export async function getPermissionsByChildId(
  childId: string,
): Promise<ChildPermissions | null> {
  await artificialDelay();
  return usePermissionsStore.getState().getChildPermissions(childId);
}

export async function getPermissionsByParentId(
  parentId: string,
): Promise<ParentPermissions | null> {
  await artificialDelay();
  return usePermissionsStore.getState().getParentPermissions(parentId);
}

export async function updateChildPermissions(
  childId: string,
  payload: PermissionUpdatePayload,
): Promise<ChildPermissions> {
  await artificialDelay();
  const updated = usePermissionsStore
    .getState()
    .updateChildPermissions(childId, payload);
  const child = useChildrenStore
    .getState()
    .getChildrenData()
    .registeredChildren.find(item => item.id === childId);
  useNotificationsStore.getState().createNotification({
    title: 'Limit ve yetkiler güncellendi',
    body: child
      ? `${child.fullName} için limit ve yetki ayarları güncellendi.`
      : 'Limit ve yetki ayarları güncellendi.',
  });
  return updated;
}

export async function updateParentPermissions(
  parentId: string,
  payload: PermissionUpdatePayload,
): Promise<ParentPermissions> {
  await artificialDelay();
  const updated = usePermissionsStore
    .getState()
    .updateParentPermissions(parentId, payload);
  const parent = useChildrenStore.getState().getChildrenData().parentInfo;
  useNotificationsStore.getState().createNotification({
    title: 'Limit ve yetkiler güncellendi',
    body:
      parent.parentId === parentId
        ? `${parent.fullName} için limit ve yetki ayarları güncellendi.`
        : 'Limit ve yetki ayarları güncellendi.',
  });
  return updated;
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
