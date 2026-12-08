import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/**
 * Bridges legacy envelopes `{ version, data }` into Zustand persist
 * shape `{ state, version }` so existing AsyncStorage keys keep working.
 */
const legacyAwareStorage: StateStorage = {
  getItem: async name => {
    const raw = await AsyncStorage.getItem(name);
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (
        parsed &&
        typeof parsed === 'object' &&
        'data' in parsed &&
        !('state' in parsed)
      ) {
        return JSON.stringify({
          state: { data: parsed.data },
          version: typeof parsed.version === 'number' ? parsed.version : 0,
        });
      }
    } catch {
      // fall through — return raw for Zustand to parse
    }
    return raw;
  },
  setItem: (name, value) => AsyncStorage.setItem(name, value),
  removeItem: name => AsyncStorage.removeItem(name),
};

export const appAsyncStorage = createJSONStorage(() => legacyAwareStorage);
