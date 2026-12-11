import type { ImageSourcePropType } from 'react-native';
import type { ColorTokens } from '@/shared/theme/colorTokens';

export const BRAND_IDS = ['kliq', 'acme'] as const;

export type BrandId = (typeof BRAND_IDS)[number];

export function isBrandId(value: string): value is BrandId {
  return (BRAND_IDS as readonly string[]).includes(value);
}

export interface BrandTheme {
  light: ColorTokens;
  dark: ColorTokens;
}

export interface BrandAssets {
  logoLight: ImageSourcePropType;
  logoDark: ImageSourcePropType;
}

export interface BrandFeatureFlags {
  /** Show promo carousel on home. */
  promoCarousel: boolean;
  /** Allow Western Union operation tile. */
  westernUnion: boolean;
  /** Allow FAST transfer operation. */
  fastTransfers: boolean;
  /** Parent approval flow for child spends. */
  parentApprovals: boolean;
}

export interface BrandEnv {
  /** Public API host (ignored when useMocks is true). */
  apiBaseUrl: string;
  /** Optional analytics key — never commit real production secrets. */
  analyticsKey: string;
  /** Sentry/DSN style endpoint placeholder. */
  crashReportingDsn: string;
}

export interface BrandConfig {
  id: BrandId;
  /** Short brand name used in copy, e.g. "Kliq". */
  displayName: string;
  /** Store / launcher display name. */
  appDisplayName: string;
  bundleId: string;
  applicationId: string;
  /** Custom URL scheme, e.g. kliqkids:// */
  deepLinkScheme: string;
  /** Associated universal-link hosts (empty until store domains exist). */
  associatedDomains: string[];
  storageKeyPrefix: string;
  receiptFilePrefix: string;
  useMocks: boolean;
  env: BrandEnv;
  features: BrandFeatureFlags;
  theme: BrandTheme;
  assets: BrandAssets;
}
