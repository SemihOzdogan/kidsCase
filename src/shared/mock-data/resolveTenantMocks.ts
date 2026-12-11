import { getSessionTenantIdSync } from '@/auth/sessionRef';
import childrenAlpha from '@/shared/mock-data/children.json';
import childrenBeta from '@/shared/mock-data/children.tenant-beta.json';
import notificationsAlpha from '@/shared/mock-data/notifications.json';
import notificationsBeta from '@/shared/mock-data/notifications.tenant-beta.json';
import transactionsSeed from '@/shared/mock-data/transactions.json';
import type {
  ChildrenData,
  NotificationItem,
  TransactionsData,
} from '@/shared/services/types';

const TENANT_BETA = 'tenant_beta';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isBetaTenant(tenantId: string | null): boolean {
  return tenantId === TENANT_BETA;
}

/** Family/home seed for the logged-in tenant. */
export function getChildrenMock(): ChildrenData {
  const tenantId = getSessionTenantIdSync();
  if (isBetaTenant(tenantId)) {
    return clone(childrenBeta as ChildrenData);
  }
  return clone(childrenAlpha as ChildrenData);
}

export function getNotificationsMock(): NotificationItem[] {
  const tenantId = getSessionTenantIdSync();
  if (isBetaTenant(tenantId)) {
    return clone(notificationsBeta.notifications as NotificationItem[]);
  }
  return clone(notificationsAlpha.notifications as NotificationItem[]);
}

/**
 * Transactions stay structurally shared, but Beta gets a renamed bag so
 * Home/history still feels tenant-specific when opened after switch.
 */
export function getTransactionsMock(): TransactionsData {
  const base = clone(transactionsSeed as TransactionsData);
  if (!isBetaTenant(getSessionTenantIdSync())) {
    return base;
  }

  // Remap known alpha child bags onto beta child ids when present.
  const byChild = (base.transactionsByChild ?? {}) as Record<string, unknown>;
  const remapped: Record<string, unknown> = {};
  const alphaIds = Object.keys(byChild);
  const betaIds = ['chd_b01', 'chd_b02'];
  alphaIds.forEach((alphaId, index) => {
    const betaId = betaIds[index];
    if (!betaId) {
      return;
    }
    const group = byChild[alphaId];
    if (group && typeof group === 'object') {
      remapped[betaId] = { ...(group as object), childId: betaId };
    }
  });
  base.transactionsByChild = remapped as TransactionsData['transactionsByChild'];

  if (Array.isArray(base.parentTransactions)) {
    base.parentTransactions = base.parentTransactions.map(tx => ({
      ...tx,
      title: `[Beta] ${String((tx as { title?: string }).title ?? '')}`,
    })) as TransactionsData['parentTransactions'];
  }

  return base;
}
