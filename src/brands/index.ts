import { resolveBrandId } from '@/brands/resolveBrandId';
import { brandRegistry } from '@/brands/registry';
import type { BrandConfig, BrandId } from '@/brands/types';

export type {
  BrandAssets,
  BrandConfig,
  BrandEnv,
  BrandFeatureFlags,
  BrandId,
  BrandTheme,
} from '@/brands/types';
export { BRAND_IDS, isBrandId } from '@/brands/types';
export { hasFeature } from '@/brands/features';

/** Resolved at runtime from native BrandConfig, with generated fallback. */
export const BRAND_ID: BrandId = resolveBrandId();

export const brand: BrandConfig = brandRegistry[BRAND_ID];

export function getBrand(id: BrandId = BRAND_ID): BrandConfig {
  return brandRegistry[id];
}

export function brandStorageKey(suffix: string): string {
  const normalized = suffix.replace(/^\/+/, '');
  return `${brand.storageKeyPrefix}/${normalized}`;
}

export function brandDeepLink(path = ''): string {
  const normalized = path.replace(/^\/+/, '');
  return normalized
    ? `${brand.deepLinkScheme}://${normalized}`
    : `${brand.deepLinkScheme}://`;
}
