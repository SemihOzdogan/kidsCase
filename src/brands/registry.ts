import { acmeBrand } from '@/brands/acme';
import { kliqBrand } from '@/brands/kliq';
import type { BrandConfig, BrandId } from '@/brands/types';

export const brandRegistry: Record<BrandId, BrandConfig> = {
  kliq: kliqBrand,
  acme: acmeBrand,
};
