import { brandStorageKey } from '@/brands';
import { detectDeviceLanguage, setAppLanguage } from '@/shared/i18n';
import { isAppLanguage } from '@/shared/i18n/types';
import { createPersistedAppStore } from '@/shared/store/_infra/createAppStore';
import type { LocaleStore } from './types';

const STORAGE_KEY = brandStorageKey('locale.prefs.v1');
const SCHEMA_VERSION = 1;

export const useLocaleStore = createPersistedAppStore<
  LocaleStore,
  Pick<LocaleStore, 'language'>
>(
  'locale',
  set => ({
    language: 'tr',

    setLanguage: language => {
      set(state => {
        state.language = language;
      });
      setAppLanguage(language);
    },

    toggleLanguage: () => {
      const next =
        useLocaleStore.getState().language === 'tr' ? 'en' : 'tr';
      set(state => {
        state.language = next;
      });
      setAppLanguage(next);
    },
  }),
  {
    name: STORAGE_KEY,
    version: SCHEMA_VERSION,
    partialize: state => ({ language: state.language }),
    merge: (persisted, current) => {
      const incoming = persisted as Partial<LocaleStore> | undefined;
      if (incoming && isAppLanguage(incoming.language)) {
        return { ...current, language: incoming.language };
      }
      return { ...current, language: detectDeviceLanguage() };
    },
  },
);
