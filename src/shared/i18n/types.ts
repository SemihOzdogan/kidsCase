export const APP_LANGUAGES = ['tr', 'en'] as const;

export type AppLanguage = (typeof APP_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: AppLanguage = 'tr';

export const LOCALE_TAGS: Record<AppLanguage, string> = {
  tr: 'tr-TR',
  en: 'en-US',
};

export function isAppLanguage(value: unknown): value is AppLanguage {
  return value === 'tr' || value === 'en';
}
