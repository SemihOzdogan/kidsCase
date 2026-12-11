import type { ImageSourcePropType } from 'react-native';

export type BrandSlug = string;

export type BrandCopy = {
  brandName: string;
  kidsName: string;
  familyName: string;
  idLabel: string;
  cardPermissions: string;
};

export type BrandFeatures = {
  cards: boolean;
  family: boolean;
  receipts: boolean;
};

/** Partial color token map — keys match `ColorTokens` in theme.ts */
export type BrandThemeOverrides = {
  light?: Record<string, string>;
  dark?: Record<string, string>;
};

export type BrandAssets = {
  logo: ImageSourcePropType;
  logoDark: ImageSourcePropType;
};

export type BrandConfig = {
  slug: BrandSlug;
  displayName: string;
  legalName: string;
  bundleId: {
    android: string;
    ios: string;
  };
  storagePrefix: string;
  apiBaseUrl: string;
  receiptFilePrefix: string;
  features: BrandFeatures;
  copy: {
    en: BrandCopy;
    tr: BrandCopy;
  };
};

export type BrandPackage = BrandConfig & {
  theme: BrandThemeOverrides;
  assets: BrandAssets;
};
