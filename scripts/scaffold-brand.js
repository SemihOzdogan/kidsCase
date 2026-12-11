#!/usr/bin/env node
/**
 * Scaffold a new white-label brand from brands/_template.
 *
 * Usage:
 *   npm run brand:scaffold -- <slug>
 *   npm run brand:scaffold -- acme2 --bundle-id com.acme2.kidsCase --name "Acme Two"
 *
 * Does NOT overwrite existing brands. After scaffold, replace placeholder
 * icons/splash under brands/<slug>/native and assets/, then:
 *   npm run brand:use -- <slug>
 *   npm run ios:<slug>  /  android:<slug>
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync, spawnSync } = require('child_process');

const root = path.join(__dirname, '..');

function parseArgs(argv) {
  const out = { slug: '', bundleId: '', name: '' };
  const rest = argv.slice(2);
  for (let i = 0; i < rest.length; i += 1) {
    const a = rest[i];
    if (a === '--bundle-id') {
      out.bundleId = rest[++i] || '';
    } else if (a === '--name') {
      out.name = rest[++i] || '';
    } else if (!a.startsWith('-') && !out.slug) {
      out.slug = a.trim();
    }
  }
  return out;
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function write(file, contents) {
  fs.writeFileSync(file, contents, 'utf8');
}

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function pbxId() {
  return crypto.randomBytes(12).toString('hex').toUpperCase();
}

function titleCase(slug) {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  execSync(`rsync -a "${from}/" "${to}/"`, { stdio: 'inherit' });
}

function ensurePlaceholderNative(slug) {
  const destSplash = path.join(
    root,
    'brands',
    slug,
    'native/ios/Images.xcassets/SplashImage.imageset',
  );
  const destIcon = path.join(
    root,
    'brands',
    slug,
    'native/ios/Images.xcassets/AppIcon.appiconset',
  );
  const srcSplash = path.join(
    root,
    'brands/kliq/native/ios/Images.xcassets/SplashImage.imageset',
  );
  const srcIcon = path.join(
    root,
    'brands/kliq/native/ios/Images.xcassets/AppIcon.appiconset',
  );
  const destAndroid = path.join(root, 'brands', slug, 'native/android/res');
  const srcAndroid = path.join(root, 'brands/kliq/native/android/res');

  const hasSplashPng = fs.existsSync(path.join(destSplash, 'splash.png'));
  if (!hasSplashPng && fs.existsSync(srcSplash)) {
    copyDir(srcSplash, destSplash);
    console.log(
      `placeholder iOS splash ← kliq (replace brands/${slug}/native/ios/.../SplashImage.imageset)`,
    );
  }
  const hasIcon = fs.existsSync(path.join(destIcon, 'Icon-App-1024x1024.png'));
  if (!hasIcon && fs.existsSync(srcIcon)) {
    copyDir(srcIcon, destIcon);
    console.log(
      `placeholder iOS AppIcon ← kliq (replace before shipping)`,
    );
  }
  if (
    fs.existsSync(srcAndroid) &&
    !fs.existsSync(path.join(destAndroid, 'drawable-nodpi/splash.png'))
  ) {
    copyDir(srcAndroid, destAndroid);
    console.log(
      `placeholder Android res ← kliq (replace brands/${slug}/native/android/res)`,
    );
  }
}

function patchBrandJson(slug, displayName, bundleId) {
  const file = path.join(root, 'brands', slug, 'brand.json');
  const json = JSON.parse(read(file));
  const name = displayName || `${titleCase(slug)} Kids`;
  const legal = displayName || titleCase(slug);
  json.slug = slug;
  json.displayName = name;
  json.legalName = legal;
  json.bundleId = { android: bundleId, ios: bundleId };
  json.storagePrefix = slug;
  json.receiptFilePrefix = `${slug}-receipt`;
  json.copy = json.copy || {};
  for (const lang of Object.keys(json.copy)) {
    json.copy[lang] = {
      ...json.copy[lang],
      brandName: legal,
      kidsName: name,
      familyName: `${legal} Family`,
      idLabel: `${legal} ID`,
      cardPermissions: `${legal} Card Permissions`,
    };
    if (lang === 'tr') {
      json.copy[lang].familyName = `${legal} Ailem`;
      json.copy[lang].cardPermissions = `${legal} Kart Kullanım İşlem Yetkileri`;
    }
  }
  write(file, `${JSON.stringify(json, null, 2)}\n`);
}

function patchIosXcconfig(slug, displayName, bundleId) {
  const file = path.join(root, 'brands', slug, 'ios.xcconfig');
  const name = displayName || `${titleCase(slug)} Kids`;
  write(
    file,
    `APP_DISPLAY_NAME = ${name}
BRAND_BUNDLE_ID = ${bundleId}
PRODUCT_BUNDLE_IDENTIFIER = $(BRAND_BUNDLE_ID)
APP_BRAND = ${slug}
// No '#' — xcconfig treats # as comment
BRAND_SPLASH_BACKGROUND = 2EE2B2
BRAND_LAUNCH_SCREEN = LaunchScreen_${slug}
BRAND_SPLASH_IMAGE = SplashImage_${slug}
`,
  );
}

function patchResolveBrand(slug) {
  const file = path.join(root, 'src/shared/brand/resolveBrand.ts');
  let src = read(file);
  if (src.includes(`brands/${slug}'`) || src.includes(`brands/${slug}"`)) {
    console.log('resolveBrand.ts already registers this slug — skip');
    return;
  }
  if (!src.includes("import kliq from '../../../brands/kliq';")) {
    fail('resolveBrand.ts: unexpected format (kliq import missing)');
  }
  src = src.replace(
    "import kliq from '../../../brands/kliq';",
    `import kliq from '../../../brands/kliq';\nimport ${slug} from '../../../brands/${slug}';`,
  );
  src = src.replace(
    /const registry: Record<string, BrandPackage> = \{([^}]+)\}/s,
    (match, body) => {
      if (body.includes(`${slug},`) || body.includes(`${slug}\n`)) {
        return match;
      }
      const trimmed = body.trim().replace(/,?\s*$/, '');
      return `const registry: Record<string, BrandPackage> = {\n  ${trimmed},\n  ${slug},\n}`;
    },
  );
  write(file, src);
  console.log('updated src/shared/brand/resolveBrand.ts');
}

function patchGradle(slug, bundleId) {
  const file = path.join(root, 'android/app/build.gradle');
  let src = read(file);
  if (src.includes(`productFlavors`) && new RegExp(`\\b${slug}\\s*\\{`).test(src)) {
    console.log('build.gradle flavor already exists — skip');
  } else {
    if (!src.includes('debuggableVariants')) {
      fail('build.gradle: debuggableVariants missing');
    }
    src = src.replace(
      /debuggableVariants = \[([^\]]+)\]/,
      (m, inner) => {
        if (inner.includes(`"${slug}Debug"`)) {
          return m;
        }
        return `debuggableVariants = [${inner.replace(/\s*$/, '')}, "${slug}Debug", "${slug}DebugOptimized"]`;
      },
    );
    const flavorBlock = `        ${slug} {
            dimension "brand"
            applicationId "${bundleId}"
            buildConfigField "String", "APP_BRAND", "\\"${slug}\\""
        }
`;
    if (src.includes('// New tenant:')) {
      src = src.replace('        // New tenant:', `${flavorBlock}        // New tenant:`);
    } else {
      src = src.replace(
        /productFlavors \{\n/,
        `productFlavors {\n${flavorBlock}`,
      );
    }
    write(file, src);
    console.log('updated android/app/build.gradle');
  }
}

function patchPackageJson(slug) {
  const file = path.join(root, 'package.json');
  const pkg = JSON.parse(read(file));
  pkg.scripts = pkg.scripts || {};
  const androidKey = `android:${slug}`;
  const iosKey = `ios:${slug}`;
  let changed = false;
  if (!pkg.scripts[androidKey]) {
    pkg.scripts[androidKey] = `node scripts/run-brand.js android ${slug}`;
    changed = true;
  }
  if (!pkg.scripts[iosKey]) {
    pkg.scripts[iosKey] = `node scripts/run-brand.js ios ${slug}`;
    changed = true;
  }
  if (changed) {
    write(file, `${JSON.stringify(pkg, null, 2)}\n`);
    console.log('updated package.json scripts');
  } else {
    console.log('package.json scripts already present — skip');
  }
}

function copyIosScheme(slug) {
  const schemesDir = path.join(
    root,
    'ios/kidsCase.xcodeproj/xcshareddata/xcschemes',
  );
  const dest = path.join(schemesDir, `kidsCase-${slug}.xcscheme`);
  if (fs.existsSync(dest)) {
    console.log('iOS scheme already exists — skip');
    return;
  }
  const src = path.join(schemesDir, 'kidsCase-kliq.xcscheme');
  if (!fs.existsSync(src)) {
    fail(`Missing template scheme: ${src}`);
  }
  fs.copyFileSync(src, dest);
  console.log(`created ios scheme kidsCase-${slug}`);
}

function patchPbxproj(slug) {
  const file = path.join(root, 'ios/kidsCase.xcodeproj/project.pbxproj');
  let src = read(file);
  if (src.includes(`LaunchScreen_${slug}.storyboard`)) {
    console.log('pbxproj already has this brand — skip');
    return;
  }

  const ids = {
    storyboardBuild: pbxId(),
    storyboardRef: pbxId(),
    png1Build: pbxId(),
    png1Ref: pbxId(),
    png2Build: pbxId(),
    png2Ref: pbxId(),
    png3Build: pbxId(),
    png3Ref: pbxId(),
  };

  const buildFiles = `		${ids.storyboardBuild} /* LaunchScreen_${slug}.storyboard in Resources */ = {isa = PBXBuildFile; fileRef = ${ids.storyboardRef} /* LaunchScreen_${slug}.storyboard */; };
		${ids.png1Build} /* SplashImage_${slug}.png in Resources */ = {isa = PBXBuildFile; fileRef = ${ids.png1Ref} /* SplashImage_${slug}.png */; };
		${ids.png2Build} /* SplashImage_${slug}@2x.png in Resources */ = {isa = PBXBuildFile; fileRef = ${ids.png2Ref} /* SplashImage_${slug}@2x.png */; };
		${ids.png3Build} /* SplashImage_${slug}@3x.png in Resources */ = {isa = PBXBuildFile; fileRef = ${ids.png3Ref} /* SplashImage_${slug}@3x.png */; };
`;
  src = src.replace(
    '/* End PBXBuildFile section */',
    `${buildFiles}/* End PBXBuildFile section */`,
  );

  const fileRefs = `		${ids.storyboardRef} /* LaunchScreen_${slug}.storyboard */ = {isa = PBXFileReference; fileEncoding = 4; lastKnownFileType = file.storyboard; name = LaunchScreen_${slug}.storyboard; path = kidsCase/LaunchScreen_${slug}.storyboard; sourceTree = "<group>"; };
		${ids.png1Ref} /* SplashImage_${slug}.png */ = {isa = PBXFileReference; lastKnownFileType = image.png; name = SplashImage_${slug}.png; path = kidsCase/LaunchImages/SplashImage_${slug}.png; sourceTree = "<group>"; };
		${ids.png2Ref} /* SplashImage_${slug}@2x.png */ = {isa = PBXFileReference; lastKnownFileType = image.png; name = "SplashImage_${slug}@2x.png"; path = "kidsCase/LaunchImages/SplashImage_${slug}@2x.png"; sourceTree = "<group>"; };
		${ids.png3Ref} /* SplashImage_${slug}@3x.png */ = {isa = PBXFileReference; lastKnownFileType = image.png; name = "SplashImage_${slug}@3x.png"; path = "kidsCase/LaunchImages/SplashImage_${slug}@3x.png"; sourceTree = "<group>"; };
`;
  src = src.replace(
    '/* End PBXFileReference section */',
    `${fileRefs}/* End PBXFileReference section */`,
  );

  // Insert into kidsCase group (after LaunchScreen_acme entry if present)
  const groupLine = `\t\t\t\t${ids.storyboardRef} /* LaunchScreen_${slug}.storyboard */,\n\t\t\t\t${ids.png1Ref} /* SplashImage_${slug}.png */,\n\t\t\t\t${ids.png2Ref} /* SplashImage_${slug}@2x.png */,\n\t\t\t\t${ids.png3Ref} /* SplashImage_${slug}@3x.png */,\n`;
  if (src.includes('LaunchScreen_acme.storyboard */,')) {
    src = src.replace(
      /(\t\t\t\tA1B2C3D4E5F600000002 \/\* LaunchScreen_acme\.storyboard \*\/,)/,
      `$1\n${groupLine.trimEnd()}`,
    );
  } else if (src.includes('LaunchScreen_kliq.storyboard */,')) {
    src = src.replace(
      /(\t\t\t\tA1B2C3D4E5F600000001 \/\* LaunchScreen_kliq\.storyboard \*\/,)/,
      `$1\n${groupLine.trimEnd()}`,
    );
  } else {
    fail('pbxproj: could not find kidsCase group launch screen entries');
  }

  const resLines = `\t\t\t\t${ids.storyboardBuild} /* LaunchScreen_${slug}.storyboard in Resources */,\n\t\t\t\t${ids.png1Build} /* SplashImage_${slug}.png in Resources */,\n\t\t\t\t${ids.png2Build} /* SplashImage_${slug}@2x.png in Resources */,\n\t\t\t\t${ids.png3Build} /* SplashImage_${slug}@3x.png in Resources */,\n`;
  if (src.includes('LaunchScreen_acme.storyboard in Resources */,')) {
    src = src.replace(
      /(\t\t\t\tA1B2C3D4E5F600000012 \/\* LaunchScreen_acme\.storyboard in Resources \*\/,)/,
      `$1\n${resLines.trimEnd()}`,
    );
  } else {
    src = src.replace(
      /(\t\t\t\tA1B2C3D4E5F600000011 \/\* LaunchScreen_kliq\.storyboard in Resources \*\/,)/,
      `$1\n${resLines.trimEnd()}`,
    );
  }

  write(file, src);
  console.log('updated ios/kidsCase.xcodeproj/project.pbxproj');
}

function main() {
  const args = parseArgs(process.argv);
  const slug = args.slug;
  if (!slug) {
    fail(
      'Usage: npm run brand:scaffold -- <slug> [--bundle-id com.x.y] [--name "Display Name"]',
    );
  }
  if (!/^[a-z][a-z0-9]*$/.test(slug)) {
    fail('Slug must be lowercase alphanumeric and start with a letter (e.g. acme2)');
  }
  if (slug.startsWith('_') || slug === 'template') {
    fail('Invalid slug');
  }

  const brandDir = path.join(root, 'brands', slug);
  if (fs.existsSync(brandDir)) {
    fail(`Brand already exists: brands/${slug}`);
  }

  const template = path.join(root, 'brands/_template');
  if (!fs.existsSync(template)) {
    fail('Missing brands/_template');
  }

  const bundleId = args.bundleId || `com.${slug}.kidsCase`;
  const displayName = args.name || '';

  console.log(`Scaffolding brand "${slug}" (${bundleId})…`);
  copyDir(template, brandDir);
  patchBrandJson(slug, displayName, bundleId);
  patchIosXcconfig(slug, displayName, bundleId);
  ensurePlaceholderNative(slug);
  patchResolveBrand(slug);
  patchGradle(slug, bundleId);
  patchPackageJson(slug);
  copyIosScheme(slug);

  const sync = spawnSync(
    process.execPath,
    [path.join(__dirname, 'set-brand.js'), slug],
    { stdio: 'inherit', cwd: root },
  );
  if (sync.status !== 0) {
    fail('brand:use / sync failed — brand folder was created; fix assets and re-run brand:use');
  }

  // pbxproj after sync so LaunchScreen + LaunchImages files exist on disk
  patchPbxproj(slug);

  console.log(`
Done. Next:
  1) Replace placeholder logo / icon / splash under brands/${slug}/
  2) Fill brand.json copy, theme.json, apiBaseUrl
  3) npm run brand:use -- ${slug}
  4) npm run ios:${slug}   or   npm run android:${slug}
`);
}

main();
