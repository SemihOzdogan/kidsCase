import type { AppLanguage } from '../../i18n/types';

export type LocaleState = {
  language: AppLanguage;
};

export type LocaleActions = {
  setLanguage: (language: AppLanguage) => void;
  toggleLanguage: () => void;
};

export type LocaleStore = LocaleState & LocaleActions;
