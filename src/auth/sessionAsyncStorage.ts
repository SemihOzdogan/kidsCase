import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';
import { getSessionTenantIdSync } from '@/auth/sessionRef';
import { sessionStorageKey } from '@/auth/storage';

/** When false, setItem is a no-op (logout / tenant rebind). */
let writesEnabled = true;

export function pauseSessionStorageWrites(): void {
  writesEnabled = false;
}

export function resumeSessionStorageWrites(): void {
  writesEnabled = true;
}

const sessionStateStorage: StateStorage = {
  getItem: async name => {
    const tenantId = getSessionTenantIdSync();
    if (!tenantId) {
      return null;
    }
    return AsyncStorage.getItem(sessionStorageKey(tenantId, name));
  },
  setItem: async (name, value) => {
    if (!writesEnabled) {
      return;
    }
    const tenantId = getSessionTenantIdSync();
    if (!tenantId) {
      return;
    }
    await AsyncStorage.setItem(sessionStorageKey(tenantId, name), value);
  },
  removeItem: async name => {
    if (!writesEnabled) {
      return;
    }
    const tenantId = getSessionTenantIdSync();
    if (!tenantId) {
      return;
    }
    await AsyncStorage.removeItem(sessionStorageKey(tenantId, name));
  },
};

/** Domain persist backend — keys are scoped to the logged-in tenant. */
export const sessionAsyncStorage = createJSONStorage(() => sessionStateStorage);
