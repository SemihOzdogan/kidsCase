import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';
import { getActiveBrandSlug, getBrandInterpolation } from '@/shared/brand';
import activeBrand from '@/shared/brand/activeBrand.json';
import en from './locales/en';
import tr from './locales/tr';
import {
  APP_LANGUAGES,
  DEFAULT_LANGUAGE,
  LOCALE_TAGS,
  isAppLanguage,
  type AppLanguage,
} from './types';

export type { AppLanguage } from './types';
export { APP_LANGUAGES, DEFAULT_LANGUAGE, LOCALE_TAGS, isAppLanguage };

const resources = {
  tr: { translation: tr },
  en: { translation: en },
} as const;

export type TranslationResources = typeof tr;

export function detectDeviceLanguage(): AppLanguage {
  const locales = RNLocalize.getLocales();
  for (const locale of locales) {
    const code = locale.languageCode?.toLowerCase();
    if (isAppLanguage(code)) {
      return code;
    }
  }
  return DEFAULT_LANGUAGE;
}

export function getLocaleTag(language: AppLanguage = getAppLanguage()): string {
  return LOCALE_TAGS[language];
}

export function getAppLanguage(): AppLanguage {
  const current = i18n.resolvedLanguage ?? i18n.language;
  return isAppLanguage(current) ? current : DEFAULT_LANGUAGE;
}

function syncBrandInterpolation(language: AppLanguage) {
  // Touch activeBrand so Metro keeps brand copy in sync after brand:use.
  void activeBrand.updatedAt;
  void getActiveBrandSlug();
  i18n.options.interpolation = {
    ...i18n.options.interpolation,
    escapeValue: false,
    defaultVariables: getBrandInterpolation(language),
  };
}

export async function setAppLanguage(language: AppLanguage): Promise<void> {
  syncBrandInterpolation(language);
  if (i18n.language === language) {
    return;
  }
  await i18n.changeLanguage(language);
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...APP_LANGUAGES],
    interpolation: {
      escapeValue: false,
      defaultVariables: getBrandInterpolation(DEFAULT_LANGUAGE),
    },
    returnNull: false,
  });
}

export default i18n;
