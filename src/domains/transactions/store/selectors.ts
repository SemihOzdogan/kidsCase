import type { TransactionsStore } from './types';

export const selectTransactionsRevision = (s: TransactionsStore) => s.revision;
