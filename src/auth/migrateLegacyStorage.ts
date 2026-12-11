import AsyncStorage from '@react-native-async-storage/async-storage';
import { sessionStorageKey } from '@/auth/storage';

const LEGACY_DOMAIN_STORAGE_KEYS = [
  'children.db.v3',
  'notifications.db.v2',
  'permissions.db.v12',
  'transactions.db.v2',
] as const;

const APP_PREFIX = '@kidsCase';

/** One-shot migrate pre-tenant keys into the session tenant bucket. */
export async function migrateLegacyDomainStorage(
  tenantId: string,
): Promise<void> {
  await Promise.all(
    LEGACY_DOMAIN_STORAGE_KEYS.map(async logicalName => {
      const nextKey = sessionStorageKey(tenantId, logicalName);
      const existing = await AsyncStorage.getItem(nextKey);
      if (existing != null) {
        return;
      }
      const legacy = await AsyncStorage.getItem(`${APP_PREFIX}/${logicalName}`);
      if (legacy == null) {
        return;
      }
      await AsyncStorage.setItem(nextKey, legacy);
    }),
  );
}
