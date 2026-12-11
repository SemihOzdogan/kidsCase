#!/usr/bin/env node
/**
 * Run Android/iOS for the active (or explicit) white-label brand.
 *
 * Usage:
 *   node scripts/run-brand.js android [slug]
 *   node scripts/run-brand.js ios [slug]
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const platform = (process.argv[2] || '').trim();
const slugArg = (process.argv[3] || '').trim();

function readBrandJson(brandSlug) {
  return JSON.parse(
    fs.readFileSync(path.join(root, 'brands', brandSlug, 'brand.json'), 'utf8'),
  );
}

function readActiveSlug() {
  if (slugArg) {
    return slugArg;
  }
  const marker = path.join(root, '.brand');
  if (fs.existsSync(marker)) {
    const value = fs.readFileSync(marker, 'utf8').trim();
    if (value) {
      return value;
    }
  }
  const active = fs.readFileSync(
    path.join(root, 'src/shared/brand/activeSlug.ts'),
    'utf8',
  );
  const match = active.match(/ACTIVE_BRAND_SLUG = '([^']+)'/);
  return match?.[1] || 'kliq';
}

if (platform !== 'android' && platform !== 'ios') {
  console.error('Usage: node scripts/run-brand.js <android|ios> [slug]');
  process.exit(1);
}

const slug = readActiveSlug();
console.log(`Running ${platform} for brand "${slug}"…`);

const setBrand = spawnSync(
  process.execPath,
  [path.join(__dirname, 'set-brand.js'), slug],
  { stdio: 'inherit', cwd: root },
);
if (setBrand.status !== 0) {
  process.exit(setBrand.status || 1);
}

// Metro often keeps the previous ACTIVE_BRAND_SLUG / theme in memory.
clearMetroCache();
console.log(
  'Metro cache cleared — restart Metro with: npm start -- --reset-cache',
);

const brandJson = readBrandJson(slug);
const env = {
  ...process.env,
  APP_BRAND: slug,
  JAVA_HOME:
    process.env.JAVA_HOME ||
    '/Applications/Android Studio.app/Contents/jbr/Contents/Home',
};

function clearMetroCache() {
  const tmp = process.env.TMPDIR || '/tmp';
  spawnSync(
    'sh',
    [
      '-c',
      [
        `rm -rf "${tmp}"/metro-* "${tmp}"/haste-map-* "${tmp}"/react-native-packager-cache-* 2>/dev/null`,
        `rm -rf "${root}/node_modules/.cache/metro" "${root}/node_modules/.cache/babel-loader" 2>/dev/null`,
      ].join('; '),
    ],
    { stdio: 'ignore' },
  );
}

if (platform === 'android') {
  console.log(`Expected package: ${brandJson.bundleId.android}`);
  const args = [
    'react-native',
    'run-android',
    `--mode=${slug}Debug`,
    '--appId',
    brandJson.bundleId.android,
  ];
  const run = spawnSync('npx', args, {
    stdio: 'inherit',
    cwd: root,
    env,
    shell: process.platform === 'win32',
  });
  process.exit(run.status || 0);
}

// iOS: uninstall + wipe DerivedData + SpringBoard launch snapshots.
// Shared SplashImage name + sticky launch cache was showing the previous
// brand's splash before SceneDelegate painted the correct one.
const iosBundleId = brandJson.bundleId.ios;
console.log(`Expected bundle: ${iosBundleId}`);
console.log('Clearing prior install + launch snapshots + DerivedData…');
spawnSync('xcrun', ['simctl', 'uninstall', 'booted', iosBundleId], {
  stdio: 'inherit',
});
spawnSync(
  'sh',
  [
    '-c',
    [
      `rm -rf "$HOME/Library/Developer/Xcode/DerivedData"/kidsCase-* 2>/dev/null`,
      `UDID=$(xcrun simctl list devices | awk -F '[()]' '/Booted/{print $2; exit}')`,
      `if [ -n "$UDID" ]; then`,
      `  rm -rf "$HOME/Library/Developer/CoreSimulator/Devices/$UDID/data/Library/Caches/Snapshots" 2>/dev/null`,
      `  find "$HOME/Library/Developer/CoreSimulator/Devices/$UDID/data/Containers/Data/Application" -type d -name Snapshots -prune -exec rm -rf {} + 2>/dev/null`,
      `fi`,
      `true`,
    ].join('; '),
  ],
  { stdio: 'inherit' },
);

const run = spawnSync(
  'npx',
  ['react-native', 'run-ios', '--scheme', `kidsCase-${slug}`],
  {
    stdio: 'inherit',
    cwd: root,
    env,
    shell: process.platform === 'win32',
  },
);
process.exit(run.status || 0);
