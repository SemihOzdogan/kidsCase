import { setAppLanguage } from '@/i18n';
import { useChildrenStore } from '@/store/children/store';
import { useLocaleStore } from '@/store/locale/store';
import { useNotificationsStore } from '@/store/notifications/store';
import { usePermissionsStore } from '@/store/permissions/store';
import { useThemeStore } from '@/store/theme/store';

let hydratePromise: Promise<void> | null = null;

/** Rehydrates persisted domain stores once before the app UI mounts. */
export function hydrateStores(): Promise<void> {
  if (!hydratePromise) {
    hydratePromise = Promise.all([
      useChildrenStore.persist.rehydrate(),
      usePermissionsStore.persist.rehydrate(),
      useNotificationsStore.persist.rehydrate(),
      useThemeStore.persist.rehydrate(),
      useLocaleStore.persist.rehydrate(),
    ]).then(async () => {
      await setAppLanguage(useLocaleStore.getState().language);
    });
  }
  return hydratePromise;
}
