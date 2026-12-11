import transactionsSeed from '@/shared/mock-data/transactions.json';
import type { TransactionsData } from '@/shared/services/types';
import { createPersistedAppStore } from '@/shared/store/_infra/createAppStore';
import type { ParentActionDecision, TransactionsStore } from './types';

const STORAGE_KEY = '@kidsCase/transactions.db.v2';
/** Bump to re-seed from transactions.json (restores default pending approvals). */
const SCHEMA_VERSION = 7;

type TxItem = {
  id: string;
  title: string;
  status: string;
  amount: number;
  requiresParentAction?: boolean;
  approvalNote?: string;
  [key: string]: unknown;
};

type TxGroup = {
  childId: string;
  summary?: {
    totalIncome?: number;
    totalExpense?: number;
    pendingApprovalCount?: number;
    pendingApprovalTotal?: number;
  };
  items: TxItem[];
  [key: string]: unknown;
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isCurrentSchema(value: unknown): value is TransactionsData {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const doc = value as TransactionsData;
  return Boolean(doc.transactionsByChild);
}

function ensurePendingApprovalFilterTab(group: TxGroup) {
  const tabs = Array.isArray(group.filterTabs)
    ? (group.filterTabs as Array<{ key?: string }>)
    : [];
  const hasPendingTab = tabs.some(tab => tab?.key === 'PENDING_APPROVAL');
  if (!hasPendingTab) {
    group.filterTabs = [...tabs, { key: 'PENDING_APPROVAL' }];
  }
}

function recomputePendingSummary(group: TxGroup) {
  const pending = group.items.filter(
    item =>
      Boolean(item.requiresParentAction) && item.status === 'PENDING_APPROVAL',
  );
  if (!group.summary) {
    group.summary = {};
  }
  group.summary.pendingApprovalCount = pending.length;
  group.summary.pendingApprovalTotal = pending.reduce(
    (sum, item) => sum + Math.abs(Number(item.amount) || 0),
    0,
  );
  ensurePendingApprovalFilterTab(group);
}

export const useTransactionsStore = createPersistedAppStore<
  TransactionsStore,
  Pick<TransactionsStore, 'data' | 'revision'>
>(
  'transactions',
  (set, get) => ({
    data: clone(transactionsSeed) as TransactionsData,
    revision: 0,

    getTransactionsData: () => clone(get().data),

    resolveParentAction: (transactionId, decision: ParentActionDecision) => {
      const snapshot = get().data;
      const bag = snapshot.transactionsByChild as Record<string, TxGroup>;

      let target:
        | {
            scope: 'child';
            childId: string;
            index: number;
            title: string;
          }
        | {
            scope: 'parent';
            index: number;
            title: string;
          }
        | null = null;

      for (const group of Object.values(bag)) {
        const index = group.items.findIndex(entry => entry.id === transactionId);
        const item = index >= 0 ? group.items[index] : null;
        if (!item?.requiresParentAction) {
          continue;
        }
        target = {
          scope: 'child',
          childId: group.childId,
          index,
          title: item.title,
        };
        break;
      }

      if (!target && Array.isArray(snapshot.parentTransactions)) {
        const list = snapshot.parentTransactions as TxItem[];
        const index = list.findIndex(entry => entry.id === transactionId);
        const item = index >= 0 ? list[index] : null;
        if (item?.requiresParentAction) {
          target = {
            scope: 'parent',
            index,
            title: item.title,
          };
        }
      }

      if (!target) {
        return null;
      }

      set(state => {
        if (target.scope === 'child') {
          const group = (
            state.data.transactionsByChild as Record<string, TxGroup>
          )[target.childId];
          const item = group?.items[target.index];
          if (!item || item.id !== transactionId || !item.requiresParentAction) {
            return;
          }
          if (decision === 'approve') {
            item.requiresParentAction = false;
            item.status = 'COMPLETED';
            delete item.approvalNote;
          } else {
            group.items.splice(target.index, 1);
          }
          recomputePendingSummary(group);
        } else {
          const list = state.data.parentTransactions as TxItem[] | undefined;
          const item = list?.[target.index];
          if (!item || item.id !== transactionId || !item.requiresParentAction) {
            return;
          }
          if (decision === 'approve') {
            item.requiresParentAction = false;
            item.status = 'COMPLETED';
            delete item.approvalNote;
          } else {
            list.splice(target.index, 1);
          }
        }
        state.revision += 1;
      });

      return {
        id: transactionId,
        title: target.title,
        decision,
      };
    },
  }),
  {
    name: STORAGE_KEY,
    version: SCHEMA_VERSION,
    partialize: state => ({ data: state.data, revision: state.revision }),
    migrate: () => ({
      data: clone(transactionsSeed) as TransactionsData,
      revision: 0,
    }),
    merge: (persisted, current) => {
      const incoming = persisted as Partial<TransactionsStore> | undefined;
      if (incoming?.data && isCurrentSchema(incoming.data)) {
        return {
          ...current,
          data: incoming.data,
          revision: incoming.revision ?? 0,
        };
      }
      return current;
    },
  },
);
