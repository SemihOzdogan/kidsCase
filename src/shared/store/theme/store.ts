import { brandStorageKey } from '@/brands';
import type { ThemeMode } from '@/shared/theme';
import { createPersistedAppStore } from '@/shared/store/_infra/createAppStore';
import type { ThemeStore } from './types';

const STORAGE_KEY = brandStorageKey('theme.prefs.v1');
const SCHEMA_VERSION = 1;

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export const useThemeStore = createPersistedAppStore<
  ThemeStore,
  Pick<ThemeStore, 'mode'>
>(
  'theme',
  set => ({
    mode: 'light',

    setMode: mode => {
      set(state => {
        state.mode = mode;
      });
    },

    toggleMode: () => {
      set(state => {
        state.mode = state.mode === 'dark' ? 'light' : 'dark';
      });
    },
  }),
  {
    name: STORAGE_KEY,
    version: SCHEMA_VERSION,
    partialize: state => ({ mode: state.mode }),
    merge: (persisted, current) => {
      const incoming = persisted as Partial<ThemeStore> | undefined;
      if (incoming && isThemeMode(incoming.mode)) {
        return { ...current, mode: incoming.mode };
      }
      return current;
    },
  },
);
