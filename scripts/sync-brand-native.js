#!/usr/bin/env node
/**
 * Sync brands/<slug>/native → platform flavor / asset locations.
 * Usage: node scripts/sync-brand-native.js [slug]
 *
 * Source of truth: brands/<slug>/  (see brands/README.md)
 * Outputs are generated — edit brands/, not ios/ or android/app/src/<slug>/.
 *
 * iOS splash rule:
 * - Canonical art: brands/<slug>/native/ios/.../SplashImage.imageset
 * - Also copied to ios/.../SplashImage_<slug>.imageset + LaunchImages/*.png
 *   (LaunchScreen cannot reliably load asset-catalog images alone)
 * - LaunchScreen_<slug> references SplashImage_<slug> (never a shared name)
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { buildLaunchStoryboard } = require('./ios-launch-storyboard');

const root = path.join(__dirname, '..');

function readActiveSlug() {
  const fromArg = (process.argv[2] || '').trim();
  if (fromArg) {
    return fromArg;
  }
  const marker = path.join(root, '.brand');
  if (fs.existsSync(marker)) {
    return fs.readFileSync(marker, 'utf8').trim();
  }
  const active = fs.readFileSync(
    path.join(root, 'src/shared/brand/activeSlug.ts'),
    'utf8',
  );
  const match = active.match(/ACTIVE_BRAND_SLUG = '([^']+)'/);
  return match?.[1] || 'kliq';
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function syncDir(from, to) {
  if (!fs.existsSync(from)) {
    console.log(`skip (missing): ${path.relative(root, from)}`);
    return false;
  }
  ensureDir(path.dirname(to));
  execSync(`rsync -a --delete "${from}/" "${to}/"`, { stdio: 'inherit' });
  console.log(`synced ${path.relative(root, from)} → ${path.relative(root, to)}`);
  return true;
}

function readSplashHex(brandRootPath) {
  const colorsFile = path.join(
    brandRootPath,
    'native/android/res/values/colors.xml',
  );
  if (!fs.existsSync(colorsFile)) {
    return '2EE2B2';
  }
  const colorsXml = fs.readFileSync(colorsFile, 'utf8');
  const match = colorsXml.match(
    /name="splash_background">\s*(#[0-9A-Fa-f]{3,8})\s*</,
  );
  return match ? match[1].replace('#', '') : '2EE2B2';
}

function copyFile(src, dest) {
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function writeSplashImageset(destSet, srcSet) {
  ensureDir(destSet);
  for (const file of fs.readdirSync(destSet)) {
    if (file.endsWith('.png') || file === 'Contents.json') {
      fs.unlinkSync(path.join(destSet, file));
    }
  }

  const mapping = [
    { src: 'splash.png', dest: 'splash.png', scale: '1x' },
    { src: 'splash@2x.png', dest: 'splash@2x.png', scale: '2x' },
    { src: 'splash@3x.png', dest: 'splash@3x.png', scale: '3x' },
  ];

  for (const item of mapping) {
    const from = path.join(srcSet, item.src);
    if (!fs.existsSync(from)) {
      console.warn(`missing splash file: ${item.src}`);
      continue;
    }
    copyFile(from, path.join(destSet, item.dest));
  }

  const contents = {
    images: mapping.map(item => ({
      filename: item.dest,
      idiom: 'universal',
      scale: item.scale,
    })),
    info: {
      author: 'xcode',
      version: 1,
    },
  };
  fs.writeFileSync(
    path.join(destSet, 'Contents.json'),
    `${JSON.stringify(contents, null, 2)}\n`,
    'utf8',
  );
}

/**
 * iOS LaunchScreen cannot reliably load images from the asset catalog — you get
 * only the storyboard backgroundColor (blank green/orange). Professional fix:
 * also ship SplashImage_<slug>[@2x|@3x].png as loose bundle files.
 *
 * - SplashImage_<slug>.imageset = SceneDelegate / UIImage(named:)
 * - LaunchImages/SplashImage_<slug>*.png = LaunchScreen.storyboard
 * - SplashImage.imageset = ACTIVE brand copy (fallback)
 */
function syncAllBrandSplashImagesets(activeSlug) {
  const brandsRoot = path.join(root, 'brands');
  const assetsRoot = path.join(root, 'ios/kidsCase/Images.xcassets');
  const launchImagesDir = path.join(root, 'ios/kidsCase/LaunchImages');
  ensureDir(assetsRoot);
  ensureDir(launchImagesDir);

  for (const file of fs.readdirSync(launchImagesDir)) {
    if (file.endsWith('.png')) {
      fs.unlinkSync(path.join(launchImagesDir, file));
    }
  }

  for (const entry of fs.readdirSync(brandsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('_')) {
      continue;
    }
    const brandSlug = entry.name;
    const srcSet = path.join(
      brandsRoot,
      brandSlug,
      'native/ios/Images.xcassets/SplashImage.imageset',
    );
    if (!fs.existsSync(srcSet)) {
      console.log(`skip splash imageset (missing): ${brandSlug}`);
      continue;
    }

    writeSplashImageset(
      path.join(assetsRoot, `SplashImage_${brandSlug}.imageset`),
      srcSet,
    );
    console.log(`synced SplashImage_${brandSlug}.imageset`);

    // Loose PNGs for LaunchScreen (must live outside Images.xcassets).
    const loose = [
      { src: 'splash.png', dest: `SplashImage_${brandSlug}.png` },
      { src: 'splash@2x.png', dest: `SplashImage_${brandSlug}@2x.png` },
      { src: 'splash@3x.png', dest: `SplashImage_${brandSlug}@3x.png` },
    ];
    for (const item of loose) {
      const from = path.join(srcSet, item.src);
      if (!fs.existsSync(from)) {
        console.warn(`missing launch png: ${brandSlug}/${item.src}`);
        continue;
      }
      fs.copyFileSync(from, path.join(launchImagesDir, item.dest));
    }
    console.log(`synced LaunchImages/SplashImage_${brandSlug}*.png`);
  }

  const activeSrc = path.join(
    brandsRoot,
    activeSlug,
    'native/ios/Images.xcassets/SplashImage.imageset',
  );
  if (fs.existsSync(activeSrc)) {
    writeSplashImageset(path.join(assetsRoot, 'SplashImage.imageset'), activeSrc);
    console.log(`synced SplashImage.imageset ← ${activeSlug}`);
  }
}

/**
 * App icon still switches with active brand (launcher), but splash art does not.
 */
function syncActiveAppIcon(slug) {
  const src = path.join(
    root,
    'brands',
    slug,
    'native/ios/Images.xcassets/AppIcon.appiconset',
  );
  const dest = path.join(
    root,
    'ios/kidsCase/Images.xcassets/AppIcon.appiconset',
  );
  if (!fs.existsSync(src)) {
    return;
  }
  syncDir(src, dest);
}

function writeBrandLaunchStoryboards(activeSlug) {
  const outDir = path.join(root, 'ios/kidsCase');
  ensureDir(outDir);
  const brandsRoot = path.join(root, 'brands');

  for (const entry of fs.readdirSync(brandsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('_')) {
      continue;
    }
    const brandSlug = entry.name;
    const brandPath = path.join(brandsRoot, brandSlug);
    const hex = readSplashHex(brandPath);
    const xml = buildLaunchStoryboard({ slug: brandSlug, hex });

    // Only write into ios/ — brands/ stays source-of-truth (assets + xcconfig),
    // not a second copy of generated storyboards.
    fs.writeFileSync(
      path.join(outDir, `LaunchScreen_${brandSlug}.storyboard`),
      xml,
      'utf8',
    );
  }

  const activeHex = readSplashHex(path.join(brandsRoot, activeSlug));
  fs.writeFileSync(
    path.join(outDir, 'LaunchScreen.storyboard'),
    buildLaunchStoryboard({ slug: activeSlug, hex: activeHex }),
    'utf8',
  );
  console.log(
    `wrote LaunchScreen_*.storyboard set → SplashImage_* (active=${activeSlug})`,
  );
}

const slug = readActiveSlug();
const brandRoot = path.join(root, 'brands', slug);
if (!fs.existsSync(brandRoot) || slug.startsWith('_')) {
  console.error(`Brand not found or template-only: ${slug}`);
  process.exit(1);
}

const androidNative = path.join(brandRoot, 'native/android/res');
const androidFlavor = path.join(root, `android/app/src/${slug}/res`);
syncDir(androidNative, androidFlavor);

syncAllBrandSplashImagesets(slug);
syncActiveAppIcon(slug);
writeBrandLaunchStoryboards(slug);

const iosBrandConfig = path.join(brandRoot, 'ios.xcconfig');
const iosActive = path.join(root, 'ios/Config/Active.xcconfig');
ensureDir(path.dirname(iosActive));
if (fs.existsSync(iosBrandConfig)) {
  const rel = path
    .relative(path.dirname(iosActive), iosBrandConfig)
    .split(path.sep)
    .join('/');
  fs.writeFileSync(
    iosActive,
    `// Generated by scripts/sync-brand-native.js / brand:use\n#include "${rel}"\n`,
    'utf8',
  );
  console.log(`wrote ios/Config/Active.xcconfig → ${rel}`);
}

console.log(`Native sync complete for brand "${slug}"`);
