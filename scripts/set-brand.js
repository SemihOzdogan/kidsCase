#!/usr/bin/env node
/**
 * Switch the active white-label brand for JS + native sync.
 * Usage: npm run brand:use -- <slug>
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const slug = (process.argv[2] || '').trim();

if (!slug) {
  console.error('Usage: npm run brand:use -- <slug>');
  process.exit(1);
}

if (slug.startsWith('_')) {
  console.error('Template folders (brands/_*) are not runnable brands.');
  process.exit(1);
}

const brandDir = path.join(root, 'brands', slug);
if (!fs.existsSync(brandDir)) {
  console.error(`Brand folder not found: brands/${slug}`);
  process.exit(1);
}

const updatedAt = Date.now();

const activeSlugTs = path.join(root, 'src/shared/brand/activeSlug.ts');
fs.writeFileSync(
  activeSlugTs,
  `/**
 * Active white-label brand. Change via \`npm run brand:use -- <slug>\`.
 * Prefer activeBrand.json at runtime — this file stays in sync for TS/Metro.
 */
export const ACTIVE_BRAND_SLUG = '${slug}' as const;
`,
  'utf8',
);

fs.writeFileSync(
  path.join(root, 'src/shared/brand/activeBrand.json'),
  `${JSON.stringify({ slug, updatedAt }, null, 2)}\n`,
  'utf8',
);
fs.writeFileSync(path.join(root, '.brand'), `${slug}\n`, 'utf8');
console.log(`Active brand set to "${slug}"`);

const sync = spawnSync(
  process.execPath,
  [path.join(__dirname, 'sync-brand-native.js'), slug],
  { stdio: 'inherit' },
);
if (sync.status !== 0) {
  process.exit(sync.status || 1);
}
