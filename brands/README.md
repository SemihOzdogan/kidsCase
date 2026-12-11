# Brands (white-label source of truth)

Her tenant bir klasör: `brands/<slug>/`.  
**Düzenlenecek yer burasıdır.** Platform altındaki kopyalar `npm run brand:use` / `brand:sync` ile üretilir.

## Klasör sözleşmesi

```
brands/<slug>/
  brand.json          # id, copy, apiBaseUrl, features
  theme.json          # JS tema override
  assets.ts           # in-app logo require’ları
  index.ts            # BrandPackage export
  ios.xcconfig        # bundle id, launch screen, splash image adı
  assets/images/      # (önerilen) JS logo dosyaları
  native/
    android/res/      # flavor overlay → android/app/src/<slug>/res
    ios/
      Images.xcassets/
        AppIcon.appiconset/
        SplashImage.imageset/   # canonical splash art (@1x/@2x/@3x)
```

`_template/` yeni tenant iskeleti. `_` ile başlayan klasörler runnable değildir.

## Source vs generated

| Kaynak (edit) | Üretilir (elle dokunma) |
|---------------|-------------------------|
| `brands/<slug>/**` | `android/app/src/<slug>/res` |
| | `ios/Config/Active.xcconfig` |
| | `ios/kidsCase/Images.xcassets/SplashImage*.imageset` |
| | `ios/kidsCase/LaunchImages/SplashImage_<slug>*.png` |
| | `ios/kidsCase/LaunchScreen_<slug>.storyboard` |
| | `src/shared/brand/activeSlug.ts` / `activeBrand.json` |

Canonical splash: `brands/<slug>/native/ios/.../SplashImage.imageset`.  
iOS LaunchScreen asset catalog’a güvenmediği için sync aynı PNG’leri `LaunchImages/` altına da kopyalar — bu kasıtlıdır, ikinci bir “kaynak” değildir.

## Yeni tenant (`brand:scaffold`)

**Otomasyon:** Yeni markanın teknik iskeletini tek komutla kurar (registry, Gradle flavor, iOS scheme, npm script, splash/launch pbxproj, sync).  
Logo / splash / renk / API **otomatik gelmez** — Brand Intake (kök `README.md` §5) ile doldurulur. Eksik native art için geçici kliq placeholder konur.

```sh
npm run brand:scaffold -- <slug>
# veya: npm run brand:scaffold -- acme2 --bundle-id com.acme2.kids --name "Acme Two"
```

Sonra placeholder’ları değiştir → `npm run brand:use -- <slug>` → `npm run ios:<slug>` / `android:<slug>`.  
Ayrıntı: kök `README.md` §6.
