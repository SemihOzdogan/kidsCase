import acme from '../../../brands/acme';
import kliq from '../../../brands/kliq';
import activeBrand from './activeBrand.json';
import { ACTIVE_BRAND_SLUG } from './activeSlug';
import type { BrandCopy, BrandPackage, BrandSlug } from './types';

/**
 * Register every shippable brand here after copying `brands/_template`
 * → `brands/<slug>` and adding an Android productFlavor.
 */
const registry: Record<string, BrandPackage> = {
  kliq,
  acme,
};

function resolveActiveSlug(): BrandSlug {
  const fromJson = (activeBrand as { slug?: string })?.slug;
  if (fromJson && registry[fromJson]) {
    return fromJson;
  }
  if (ACTIVE_BRAND_SLUG && registry[ACTIVE_BRAND_SLUG]) {
    return ACTIVE_BRAND_SLUG;
  }
  return 'kliq';
}

export function listBrandSlugs(): BrandSlug[] {
  return Object.keys(registry);
}

export function getActiveBrandSlug(): BrandSlug {
  return resolveActiveSlug();
}

export function getBrand(slug: BrandSlug = resolveActiveSlug()): BrandPackage {
  const brand = registry[slug] ?? registry.kliq;
  if (!brand) {
    throw new Error(`Unknown brand: ${slug}`);
  }
  return brand;
}

export function getBrandCopy(
  language: keyof BrandPackage['copy'] = 'tr',
): BrandCopy {
  const brand = getBrand();
  return brand.copy[language] ?? brand.copy.en;
}

export function getBrandInterpolation(
  language: keyof BrandPackage['copy'] = 'tr',
) {
  const copy = getBrandCopy(language);
  return {
    brandName: copy.brandName,
    brandKidsName: copy.kidsName,
    brandFamilyName: copy.familyName,
    brandIdLabel: copy.idLabel,
    brandCardPermissions: copy.cardPermissions,
    brandLegalName: getBrand().legalName,
  };
}
