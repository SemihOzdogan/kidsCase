#!/usr/bin/env node
/**
 * Build a signed (or locally unsigned fallback) release artifact for one brand.
 *
 * Usage:
 *   node scripts/release-brand.js android kliq
 *   node scripts/release-brand.js android acme
 */
const { spawnSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ALLOWED = ['kliq', 'acme'];

const platform = (process.argv[2] || '').trim().toLowerCase();
const brandId = (process.argv[3] || '').trim().toLowerCase();

if (platform !== 'android' || !ALLOWED.includes(brandId)) {
  console.error('Usage: node scripts/release-brand.js android <kliq|acme>');
  process.exit(1);
}

function run(command, args, opts = {}) {
  const result = spawnSync(command, args, {
    cwd: opts.cwd || ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: process.env,
  });
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

run('node', ['scripts/set-brand.js', brandId]);

const gradleTask =
  brandId === 'acme' ? 'assembleAcmeRelease' : 'assembleKliqRelease';

run('./gradlew', [':app:' + gradleTask], {
  cwd: path.join(ROOT, 'android'),
});

console.log(
  `\nRelease APK → android/app/build/outputs/apk/${brandId}/release/`,
);
