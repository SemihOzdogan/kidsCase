#!/usr/bin/env node
/**
 * Professional single entry: one brand → matching native + JS run.
 *
 * Usage:
 *   node scripts/run-brand.js android kliq
 *   node scripts/run-brand.js android acme
 *   node scripts/run-brand.js ios kliq
 *   node scripts/run-brand.js ios acme
 */
const { spawnSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ALLOWED = ['kliq', 'acme'];

const platform = (process.argv[2] || '').trim().toLowerCase();
const brandId = (process.argv[3] || 'kliq').trim().toLowerCase();

if (!['android', 'ios'].includes(platform)) {
  console.error('Usage: node scripts/run-brand.js <android|ios> <kliq|acme>');
  process.exit(1);
}
if (!ALLOWED.includes(brandId)) {
  console.error(`Unknown brand "${brandId}". Allowed: ${ALLOWED.join(', ')}`);
  process.exit(1);
}

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

// Align JS + iOS xcconfig/assets before native build.
run('node', ['scripts/set-brand.js', brandId]);

if (platform === 'android') {
  const appId =
    brandId === 'acme' ? 'com.acme.kidsCase' : 'com.kliq.kidsCase';
  run('npx', [
    'react-native',
    'run-android',
    '--mode',
    `${brandId}Debug`,
    '--appId',
    appId,
  ]);
} else {
  run('npx', [
    'react-native',
    'run-ios',
    '--scheme',
    `kidsCase-${brandId}`,
  ]);
}
