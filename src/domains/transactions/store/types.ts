import type { TransactionsData } from '@/shared/services/types';

export type ParentActionDecision = 'approve' | 'reject';

export interface TransactionsStore {
  data: TransactionsData;
  revision: number;
  getTransactionsData: () => TransactionsData;
  resolveParentAction: (
    transactionId: string,
    decision: ParentActionDecision,
  ) => {
    id: string;
    title: string;
    decision: ParentActionDecision;
  } | null;
  /** Re-seed mock transactions — used on tenant switch. */
  resetTransactionsState: () => Promise<void>;
}
