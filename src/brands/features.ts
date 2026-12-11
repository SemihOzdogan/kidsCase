import { brand } from '@/brands';
import type { BrandFeatureFlags } from '@/brands/types';

export function hasFeature(flag: keyof BrandFeatureFlags): boolean {
  return Boolean(brand.features[flag]);
}
