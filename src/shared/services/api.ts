import {
  localizePermissionsSubject,
  resolveActionLabel,
  resolveCategoryLabel,
  resolveOnboardingCopy,
  resolveOperationLabel,
  resolvePromoCopy,
  resolveQuickActionLabel,
  resolveTxRowLabel,
} from '@/shared/content/resolve';
import i18n from '@/shared/i18n';
import { formatMoneyAmount } from '@/shared/i18n/format';
import {
  useChildrenStore,
  useNotificationsStore,
  usePermissionsStore,
  useTransactionsStore,
  type ParentActionDecision,
  type PermissionUpdatePayload,
} from '@/shared/store';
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
  PendingSpendApprovalItem,
  PendingSpendApprovalsSummary,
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

export async function getRemovedChildren(): Promise<CandidateChild[]> {
  const removedIds = new Set(useChildrenStore.getState().removedChildIds);
  if (removedIds.size === 0) {
    return [];
  }
  const available = await getAvailableToAddChildren();
  return available.filter(child => removedIds.has(child.id));
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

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
      title: i18n.t('content.notification.memberAdded.title'),
      body: i18n.t('content.notification.memberAdded.body', {
        name: registered.fullName,
      }),
    });
  }
  return registered;
}

export async function registerChildren(
  candidateIds: string[],
): Promise<RegisteredChild[]> {
  if (candidateIds.length === 0) {
    return [];
  }
  await artificialDelay();
  const registered: RegisteredChild[] = [];
  for (const candidateId of candidateIds) {
    const child = useChildrenStore.getState().registerChild(candidateId);
    if (child) {
      registered.push(child);
      useNotificationsStore.getState().createNotification({
        title: i18n.t('content.notification.memberAdded.title'),
        body: i18n.t('content.notification.memberAdded.body', {
          name: child.fullName,
        }),
      });
    }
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

export type RemoveChildResult =
  | { status: 'removed'; child: RegisteredChild }
  | { status: 'blocked'; reason: 'NOT_FOUND'; child: null };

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
    title: i18n.t('content.notification.accountClosed.title'),
    body: i18n.t('content.notification.accountClosed.body', {
      name: closed.fullName,
    }),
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
      title: i18n.t('content.notification.accountOpened.title'),
      body: i18n.t('content.notification.accountOpened.body', {
        name: reopened.fullName,
      }),
    });
  }
  return reopened;
}

export async function removeChild(
  childId: string,
): Promise<RemoveChildResult> {
  await artificialDelay();
  const existing = useChildrenStore
    .getState()
    .getChildrenData()
    .registeredChildren.find(child => child.id === childId);
  if (!existing) {
    return { status: 'blocked', reason: 'NOT_FOUND', child: null };
  }

  const removed = useChildrenStore.getState().removeChild(childId);
  if (!removed) {
    return { status: 'blocked', reason: 'NOT_FOUND', child: null };
  }

  useNotificationsStore.getState().createNotification({
    title: i18n.t('content.notification.memberRemoved.title'),
    body: i18n.t('content.notification.memberRemoved.body', {
      name: removed.fullName,
    }),
  });
  return { status: 'removed', child: removed };
}

function localizeDetailMeta<T extends {
  accountActions: Array<{ key: string; label?: string }>;
  financialActions: Array<{ key: string; label?: string }>;
}>(data: T) {
  return {
    ...data,
    accountActions: data.accountActions.map(action => ({
      ...action,
      label: resolveActionLabel(action.key),
    })),
    financialActions: data.financialActions.map(action => ({
      ...action,
      label: resolveActionLabel(action.key),
    })),
  };
}

export async function getChildDetailMeta(): Promise<ChildDetailMeta> {
  const { data } = await apiClient.get<ChildDetailMeta>('/child-detail');
  return localizeDetailMeta(data) as ChildDetailMeta;
}

export async function getParentDetailMeta(): Promise<ParentDetailMeta> {
  const { data } = await apiClient.get<ParentDetailMeta>('/parent-detail');
  return localizeDetailMeta(data) as ParentDetailMeta;
}

// ── Transactions ────────────────────────────────────────────────────

function formatTransactionDateTime(iso: string): string {
  const day = iso.slice(0, 10);
  const time = iso.slice(11, 16);
  const [year, month, date] = day.split('-');
  return `${date}.${month}.${year} - ${time}`;
}

function formatAbsoluteAmount(amount: number) {
  return formatMoneyAmount(amount, { absolute: true });
}

type RawTransactionItem = {
  id: string;
  title: string;
  category?: string;
  categoryCode?: string;
  status: string;
  amount: number;
  date: string;
  icon?: string;
  categoryIcon?: string;
  formattedDate?: string;
  channel?: string;
  channelCode?: string;
  fee?: number;
  requiresParentAction?: boolean;
  approvalNote?: string;
  detail?: {
    headline?: string;
    subheadline?: string;
    subheadlineCode?: string;
    rows?: Array<{
      label?: string;
      labelKey?: string;
      value?: string;
      valueCode?: string;
      emphasize?: boolean;
    }>;
  };
};

function resolveChannelLabel(code?: string) {
  if (!code) {
    return i18n.t('transaction.channelDefault');
  }
  const key = `content.channel.${code}`;
  const translated = i18n.t(key);
  return translated === key ? code : translated;
}

function buildDefaultDetailRows(
  item: RawTransactionItem,
  categoryLabel: string,
  channelLabel: string,
  formattedDateTime: string,
  fee: number,
) {
  const rows = [
    { label: i18n.t('transaction.type'), value: categoryLabel },
    { label: i18n.t('transaction.date'), value: formattedDateTime },
    {
      label: i18n.t('transaction.channel'),
      value: channelLabel,
    },
    {
      label: i18n.t('common.amount'),
      value: formatAbsoluteAmount(item.amount),
    },
  ];
  if (fee > 0) {
    rows.push({
      label: i18n.t('transaction.fee'),
      value: formatAbsoluteAmount(fee),
    });
  }
  rows.push({ label: i18n.t('transaction.description'), value: '-' });
  return rows;
}

function mapDetailRows(
  item: RawTransactionItem,
  categoryLabel: string,
  channelLabel: string,
  formattedDateTime: string,
  fee: number,
) {
  const rawRows = item.detail?.rows;
  if (!rawRows || rawRows.length === 0) {
    return buildDefaultDetailRows(
      item,
      categoryLabel,
      channelLabel,
      formattedDateTime,
      fee,
    );
  }

  return rawRows.map(row => {
    const label = row.labelKey
      ? resolveTxRowLabel(row.labelKey)
      : row.label ?? '';
    let value = row.value ?? '';
    if (row.valueCode) {
      if (row.valueCode === 'FAST_OUT_TYPE') {
        value = resolveCategoryLabel('FAST_OUT_TYPE');
      } else if (row.labelKey === 'channel') {
        value = resolveChannelLabel(row.valueCode);
      } else {
        value = resolveCategoryLabel(row.valueCode);
      }
    } else if (row.labelKey === 'amount') {
      value = formatAbsoluteAmount(item.amount);
    } else if (row.labelKey === 'fee') {
      value = formatAbsoluteAmount(fee);
    } else if (row.labelKey === 'date') {
      value = formattedDateTime;
    } else if (row.labelKey === 'type' && !row.valueCode) {
      value = categoryLabel;
    } else if (row.labelKey === 'channel' && !row.valueCode) {
      value = channelLabel;
    }
    return { label, value, emphasize: row.emphasize };
  });
}

function mapTransactionItem(
  item: RawTransactionItem,
  childId?: string,
): NormalizedTransaction {
  const formattedDateTime = formatTransactionDateTime(item.date);
  const fee = item.fee ?? 0;
  const amountInKurus = Math.round(item.amount * 100);
  const feeInKurus = Math.round(fee * 100);
  const totalInKurus = Math.abs(amountInKurus) + feeInKurus;
  const categoryCode = item.categoryCode ?? item.category ?? 'OUTGOING';
  const categoryLabel = item.categoryCode
    ? resolveCategoryLabel(item.categoryCode)
    : item.category ?? resolveCategoryLabel('OUTGOING');
  const channelLabel = resolveChannelLabel(
    item.channelCode ?? item.channel,
  );
  const subheadline = item.detail?.subheadlineCode
    ? resolveCategoryLabel(item.detail.subheadlineCode)
    : item.detail?.subheadline ?? categoryLabel;
  const detailRows = mapDetailRows(
    item,
    categoryLabel,
    channelLabel,
    formattedDateTime,
    fee,
  );

  return {
    id: item.id,
    title: item.title,
    category: categoryLabel,
    categoryCode,
    childId,
    status: item.status,
    day: item.date.slice(0, 10),
    time: item.date.slice(11, 16),
    amountInKurus,
    feeInKurus,
    totalInKurus,
    icon: item.icon ?? item.categoryIcon,
    formattedDateTime,
    channel: channelLabel,
    headline: item.detail?.headline ?? item.title,
    subheadline,
    detailRows,
    formattedTotal: formatAbsoluteAmount(totalInKurus / 100),
    requiresParentAction: Boolean(item.requiresParentAction),
    approvalNote: item.approvalNote,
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

export async function getPendingSpendApprovalsSummary(): Promise<PendingSpendApprovalsSummary> {
  const [{ data: txData }, children] = await Promise.all([
    apiClient.get<TransactionsData>('/transactions'),
    getRegisteredChildren(),
  ]);
  const nameById = new Map(
    children.map(child => [child.id, child.fullName] as const),
  );

  const pendingChildren = Object.values(txData.transactionsByChild)
    .map(group => {
      const pendingItems = group.items.filter(
        item =>
          Boolean(
            'requiresParentAction' in item && item.requiresParentAction,
          ) &&
          'status' in item &&
          item.status === 'PENDING_APPROVAL',
      );
      if (pendingItems.length === 0) {
        return null;
      }
      const amount = pendingItems.reduce(
        (sum, item) => sum + Math.abs(Number(item.amount) || 0),
        0,
      );
      return {
        childId: group.childId,
        childName: nameById.get(group.childId) ?? group.childId,
        count: pendingItems.length,
        amount,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry != null)
    .sort((left, right) => right.count - left.count);

  const totalCount = pendingChildren.reduce((sum, entry) => sum + entry.count, 0);
  const totalAmount = pendingChildren.reduce(
    (sum, entry) => sum + entry.amount,
    0,
  );
  const primary = pendingChildren[0] ?? null;

  return {
    totalCount,
    totalAmount,
    children: pendingChildren,
    primaryChildId: primary?.childId ?? null,
    primaryChildName: primary?.childName ?? null,
  };
}

export async function getPendingSpendApprovalItems(): Promise<
  PendingSpendApprovalItem[]
> {
  const [{ data: txData }, children] = await Promise.all([
    apiClient.get<TransactionsData>('/transactions'),
    getRegisteredChildren(),
  ]);
  const nameById = new Map(
    children.map(child => [child.id, child.fullName] as const),
  );

  return Object.values(txData.transactionsByChild)
    .flatMap(group => {
      const childName = nameById.get(group.childId) ?? group.childId;
      return group.items
        .filter(
          item =>
            Boolean(
              'requiresParentAction' in item && item.requiresParentAction,
            ) &&
            'status' in item &&
            item.status === 'PENDING_APPROVAL',
        )
        .map(item => {
          const mapped = mapTransactionItem(item, group.childId);
          return {
            id: mapped.id,
            title: mapped.title,
            childId: group.childId,
            childName,
            approvalNote: mapped.approvalNote,
            amountInKurus: mapped.amountInKurus,
            formattedDateTime: mapped.formattedDateTime ?? '',
            icon: mapped.icon,
            day: mapped.day,
            time: mapped.time,
          } satisfies PendingSpendApprovalItem;
        });
    })
    .sort((left, right) =>
      `${right.day}T${right.time}`.localeCompare(`${left.day}T${left.time}`),
    );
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

export async function resolveParentTransactionAction(
  transactionId: string,
  decision: ParentActionDecision,
): Promise<{ id: string; title: string; decision: ParentActionDecision } | null> {
  await artificialDelay();
  const resolved = useTransactionsStore
    .getState()
    .resolveParentAction(transactionId, decision);
  if (!resolved) {
    return null;
  }

  useNotificationsStore.getState().createNotification({
    title: i18n.t(
      decision === 'approve'
        ? 'content.notification.txApproved.title'
        : 'content.notification.txRejected.title',
    ),
    body: i18n.t(
      decision === 'approve'
        ? 'content.notification.txApproved.body'
        : 'content.notification.txRejected.body',
      { title: resolved.title },
    ),
  });

  return resolved;
}

function localizeChildTransactionsGroup(
  group: ChildTransactionsGroup,
  childId?: string,
): ChildTransactionsGroup {
  return {
    ...group,
    ...(childId ? { childId } : null),
    items: group.items.map(item => {
      const categoryCode =
        'categoryCode' in item && item.categoryCode
          ? String(item.categoryCode)
          : 'category' in item && item.category
            ? String(item.category)
            : 'OUTGOING';
      return {
        ...item,
        categoryCode,
        category: resolveCategoryLabel(categoryCode),
      };
    }),
  } as ChildTransactionsGroup;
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
    return localizeChildTransactionsGroup(group);
  }

  const emptyTemplate = data.transactionsByChild.chd_102;
  if (!emptyTemplate) {
    return null;
  }
  return localizeChildTransactionsGroup(emptyTemplate, childId);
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
  const raw = usePermissionsStore.getState().getChildPermissions(childId);
  return raw
    ? (localizePermissionsSubject(raw) as unknown as ChildPermissions)
    : null;
}

export async function getPermissionsByParentId(
  parentId: string,
): Promise<ParentPermissions | null> {
  await artificialDelay();
  const raw = usePermissionsStore.getState().getParentPermissions(parentId);
  return raw
    ? (localizePermissionsSubject(raw) as unknown as ParentPermissions)
    : null;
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
    title: i18n.t('content.notification.permissionsUpdated.title'),
    body: child
      ? i18n.t('content.notification.permissionsUpdated.body', {
          name: child.fullName,
        })
      : i18n.t('content.notification.permissionsUpdated.bodyGeneric'),
  });
  return localizePermissionsSubject(updated) as unknown as ChildPermissions;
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
    title: i18n.t('content.notification.permissionsUpdated.title'),
    body:
      parent.parentId === parentId
        ? i18n.t('content.notification.permissionsUpdated.body', {
            name: parent.fullName,
          })
        : i18n.t('content.notification.permissionsUpdated.bodyGeneric'),
  });
  return localizePermissionsSubject(updated) as unknown as ParentPermissions;
}

// ── Content / UI payloads ───────────────────────────────────────────

export async function getOnboarding(): Promise<OnboardingData> {
  await artificialDelay();
  return resolveOnboardingCopy() as OnboardingData;
}

export async function getNotifications(): Promise<NotificationItem[]> {
  const { data } = await apiClient.get<NotificationsData>('/notifications');
  return data.notifications as NotificationItem[];
}

export async function getPromoSlides(): Promise<PromoSlide[]> {
  const { data } = await apiClient.get<PromoData>('/promo');
  return data.slides.map(slide => ({
    id: slide.id,
    ...resolvePromoCopy(slide.id),
  }));
}

export async function getOperations(): Promise<OperationItem[]> {
  const { data } = await apiClient.get<OperationsData>('/operations');
  return data.items.map(item => ({
    kind: item.kind as OperationItem['kind'],
    isNew: item.isNew,
    label: resolveOperationLabel(item.kind),
  }));
}

export type HomeQuickAction = {
  code: string;
  icon: string;
  label: string;
};

export async function getHomeQuickActions(): Promise<HomeQuickAction[]> {
  const { data } = await apiClient.get<HomeData>('/home');
  return data.quickActions.map(action => ({
    code: action.code,
    icon: action.icon,
    label: resolveQuickActionLabel(action.code),
  }));
}
