/**
 * Point these at tenant logos under brands/<slug>/ or shared placeholders.
 * Copy brands/_template → brands/<slug>, then register in resolveBrand.ts.
 */
export const assets = {
  logo: require('../../src/shared/assets/images/kliqLogo.png'),
  logoDark: require('../../src/shared/assets/images/dark/kliqLogo.png'),
} as const;
