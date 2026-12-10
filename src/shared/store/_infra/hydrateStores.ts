import { setAppLanguage } from '@/shared/i18n';
import { useChildrenStore } from '@/domains/family/store/store';
import { useLocaleStore } from '@/shared/store/locale/store';
import { useNotificationsStore } from '@/domains/notifications/store/store';
import { usePermissionsStore } from '@/domains/permissions/store/store';
import { useTransactionsStore } from '@/domains/transactions/store/store';
import { useThemeStore } from '@/shared/store/theme/store';

let hydratePromise: Promise<void> | null = null;

export function hydrateStores(): Promise<void> {
  if (!hydratePromise) {
    hydratePromise = Promise.all([
      useChildrenStore.persist.rehydrate(),
      usePermissionsStore.persist.rehydrate(),
      useNotificationsStore.persist.rehydrate(),
      useTransactionsStore.persist.rehydrate(),
      useThemeStore.persist.rehydrate(),
      useLocaleStore.persist.rehydrate(),
    ]).then(async () => {
      await setAppLanguage(useLocaleStore.getState().language);
    });
  }
  return hydratePromise;
}
