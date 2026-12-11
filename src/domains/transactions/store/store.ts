import { sessionAsyncStorage } from '@/auth/sessionAsyncStorage';
import { getTransactionsMock } from '@/shared/mock-data/resolveTenantMocks';
import type { TransactionsData } from '@/shared/services/types';
import { createPersistedAppStore } from '@/shared/store/_infra/createAppStore';
import type { ParentActionDecision, TransactionsStore } from './types';

/** Logical key — physically prefixed with the logged-in tenant via sessionAsyncStorage. */
const STORAGE_KEY = 'transactions.db.v2';
const SCHEMA_VERSION = 2;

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
}

export const useTransactionsStore = createPersistedAppStore<
  TransactionsStore,
  Pick<TransactionsStore, 'data' | 'revision'>
>(
  'transactions',
  (set, get) => ({
    data: getTransactionsMock(),
    revision: 0,

    getTransactionsData: () => clone(get().data),

    resolveParentAction: (transactionId, decision: ParentActionDecision) => {
      let resolved: { id: string; title: string; decision: ParentActionDecision } | null =
        null;

      set(state => {
        const bag = state.data.transactionsByChild as Record<string, TxGroup>;
        for (const group of Object.values(bag)) {
          const index = group.items.findIndex(
            entry => entry.id === transactionId,
          );
          if (index < 0) {
            continue;
          }
          const item = group.items[index];
          if (!item?.requiresParentAction) {
            continue;
          }
          resolved = {
            id: item.id,
            title: item.title,
            decision,
          };
          if (decision === 'approve') {
            item.requiresParentAction = false;
            item.status = 'COMPLETED';
            delete item.approvalNote;
          } else {
            group.items.splice(index, 1);
          }
          recomputePendingSummary(group);
          break;
        }

        if (!resolved && Array.isArray(state.data.parentTransactions)) {
          const list = state.data.parentTransactions as TxItem[];
          const index = list.findIndex(entry => entry.id === transactionId);
          const item = index >= 0 ? list[index] : null;
          if (item?.requiresParentAction) {
            resolved = {
              id: item.id,
              title: item.title,
              decision,
            };
            if (decision === 'approve') {
              item.requiresParentAction = false;
              item.status = 'COMPLETED';
              delete item.approvalNote;
            } else {
              list.splice(index, 1);
            }
          }
        }

        if (resolved) {
          state.revision += 1;
        }
      });

      return resolved;
    },

    resetTransactionsState: async () => {
      set(state => {
        state.data = getTransactionsMock();
        state.revision += 1;
      });
    },
  }),
  {
    name: STORAGE_KEY,
    storage: sessionAsyncStorage,
    version: SCHEMA_VERSION,
    partialize: state => ({ data: state.data, revision: state.revision }),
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
