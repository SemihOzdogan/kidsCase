import type { AppLanguage } from '@/shared/i18n/types';

export interface LocaleState {
  language: AppLanguage;
}

export interface LocaleActions {
  setLanguage: (language: AppLanguage) => void;
  toggleLanguage: () => void;
}

export type LocaleStore = LocaleState & LocaleActions;
