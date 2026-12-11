import { useChildrenStore } from '@/domains/family/store/store';
import { useNotificationsStore } from '@/domains/notifications/store/store';
import { usePermissionsStore } from '@/domains/permissions/store/store';
import { useTransactionsStore } from '@/domains/transactions/store/store';
import {
  pauseSessionStorageWrites,
  resumeSessionStorageWrites,
} from '@/auth/sessionAsyncStorage';

/** Reset in-memory domain caches (writes paused so disk is not clobbered). */
export async function resetSessionScopedState(): Promise<void> {
  useChildrenStore.getState().resetChildrenState();
  await useNotificationsStore.getState().resetNotificationsState();
  await usePermissionsStore.getState().resetPermissionsState();
  await useTransactionsStore.getState().resetTransactionsState();
}

/**
 * Load domain stores for the current session tenant.
 * Used after login when the tenant id changes.
 */
export async function rehydrateSessionScopedStores(): Promise<void> {
  pauseSessionStorageWrites();
  try {
    await resetSessionScopedState();
  } finally {
    resumeSessionStorageWrites();
  }

  await Promise.all([
    useChildrenStore.persist.rehydrate(),
    usePermissionsStore.persist.rehydrate(),
    useNotificationsStore.persist.rehydrate(),
    useTransactionsStore.persist.rehydrate(),
  ]);
}
