import type { LocaleStore } from './types';

export const selectLanguage = (state: LocaleStore) => state.language;
