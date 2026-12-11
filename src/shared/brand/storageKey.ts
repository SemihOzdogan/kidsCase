import { getBrand } from './resolveBrand';

/**
 * AsyncStorage / persist key namespaced by the active brand.
 * kliq keeps `kidsCase` prefix so existing installs do not reset.
 */
export function storageKey(suffix: string): string {
  const normalized = suffix.replace(/^@/, '').replace(/^\//, '');
  return `@${getBrand().storagePrefix}/${normalized}`;
}
