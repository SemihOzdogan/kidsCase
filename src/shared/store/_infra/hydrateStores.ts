import {
  migrateLegacyDomainStorage,
  useAuthStore,
} from '@/auth';
import { getSessionTenantIdSync } from '@/auth/sessionRef';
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
    // Auth session first — tenant scope lives inside the session.
    hydratePromise = Promise.all([
      useAuthStore.persist.rehydrate(),
      useThemeStore.persist.rehydrate(),
      useLocaleStore.persist.rehydrate(),
    ])
      .then(() => useAuthStore.getState().bootstrap())
      .then(async () => {
        const tenantId = getSessionTenantIdSync();
        if (tenantId) {
          await migrateLegacyDomainStorage(tenantId);
        }
      })
      .then(() =>
        Promise.all([
          useChildrenStore.persist.rehydrate(),
          usePermissionsStore.persist.rehydrate(),
          useNotificationsStore.persist.rehydrate(),
          useTransactionsStore.persist.rehydrate(),
        ]),
      )
      .then(async () => {
        await setAppLanguage(useLocaleStore.getState().language);
      });
  }
  return hydratePromise;
}
