import { useChildrenStore } from '../children/store';
import { useNotificationsStore } from '../notifications/store';
import { usePermissionsStore } from '../permissions/store';
import { useThemeStore } from '../theme/store';

let hydratePromise: Promise<void> | null = null;

/** Rehydrates persisted domain stores once before the app UI mounts. */
export function hydrateStores(): Promise<void> {
  if (!hydratePromise) {
    hydratePromise = Promise.all([
      useChildrenStore.persist.rehydrate(),
      usePermissionsStore.persist.rehydrate(),
      useNotificationsStore.persist.rehydrate(),
      useThemeStore.persist.rehydrate(),
    ]).then(() => undefined);
  }
  return hydratePromise;
}
