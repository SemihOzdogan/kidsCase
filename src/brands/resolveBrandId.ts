import { NativeModules, Platform } from 'react-native';
import { BRAND_ID as generatedBrandId } from '@/brands/activeBrandId';
import { isBrandId, type BrandId } from '@/brands/types';

type BrandConfigNative = {
  brandId?: string;
};

/**
 * Native build is the source of truth (Android BuildConfig / iOS Info.plist).
 * Generated activeBrandId.ts is the Metro/test fallback before the bridge exists.
 */
export function resolveBrandId(): BrandId {
  const native = NativeModules.BrandConfig as BrandConfigNative | undefined;
  const fromNative = native?.brandId;

  if (typeof fromNative === 'string' && isBrandId(fromNative)) {
    if (__DEV__ && fromNative !== generatedBrandId) {
      // eslint-disable-next-line no-console
      console.warn(
        `[brand] Native BRAND_ID="${fromNative}" differs from generated "${generatedBrandId}" (${Platform.OS}). Using native.`,
      );
    }
    return fromNative;
  }

  return generatedBrandId;
}
