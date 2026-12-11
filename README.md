# kidsCase

White-label React Native uygulaması. Tek kod tabanından birden fazla marka (`kliq`, `acme`) native flavor / scheme ile üretilir.

| | |
| --- | --- |
| **Framework** | React Native `0.88` |
| **Dil** | TypeScript |
| **State** | Zustand |
| **Navigasyon** | React Navigation (native stack) |
| **i18n** | i18next (`en` / `tr`) |
| **Node** | `>= 22.11.0` |

---

## İçindekiler

- [Gereksinimler](#gereksinimler)
- [Kurulum](#kurulum)
- [Çalıştırma](#çalıştırma)
- [Multi-brand mimari](#multi-brand-mimari)
- [Proje yapısı](#proje-yapısı)
- [Yeni marka ekleme](#yeni-marka-ekleme)
- [Release / imzalama](#release--imzalama)
- [CI](#ci)
- [Sık kullanılan komutlar](#sık-kullanılan-komutlar)
- [Sorun giderme](#sorun-giderme)

---

## Gereksinimler

- Node.js **22.11+**
- npm
- [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) (Xcode, Android Studio, JDK 17)
- iOS için: CocoaPods (`bundle install` → `bundle exec pod install`)
- Android emulator veya cihaz / iOS Simulator veya cihaz

---

## Kurulum

```bash
git clone <repo-url>
cd kidsCase
npm install
```

### iOS

```bash
bundle install
bundle exec pod install --project-directory=ios
```

### Marka seçimi (opsiyonel)

Varsayılan marka `kliq`. Açıkça seçmek için:

```bash
npm run brand:kliq
# veya
npm run brand:acme
```

Bu komut:

- `.brand` ve `src/brands/activeBrandId.ts` dosyalarını günceller
- iOS `Brand.xcconfig`, App Icon ve Splash asset’lerini senkronlar
- LaunchScreen aksan rengini markaya göre ayarlar

Android’de flavor zaten native kaynak; Gradle build sırasında JS brand’i de `scripts/set-brand.js --js-only` ile hizalar.

---

## Çalıştırma

Metro’yu ayrı başlatmak istersen:

```bash
npm start
```

### Markaya göre run

| Komut | Açıklama |
| --- | --- |
| `npm run android` | Android · **kliq** (debug) |
| `npm run android:kliq` | Android · kliq |
| `npm run android:acme` | Android · acme |
| `npm run ios` | iOS · **kliq** |
| `npm run ios:kliq` | iOS · kliq (`kidsCase-kliq` scheme) |
| `npm run ios:acme` | iOS · acme (`kidsCase-acme` scheme) |

`run-brand` script’i önce `set-brand` çalıştırır, sonra native build’i doğru flavor / scheme ile başlatır.

**Android applicationId**

| Marka | applicationId | Flavor |
| --- | --- | --- |
| kliq | `com.kliq.kidsCase` | `kliqDebug` |
| acme | `com.acme.kidsCase` | `acmeDebug` |

İki marka aynı cihazda yan yana kurulabilir.

---

## Multi-brand mimari

```
┌─────────────────────────────────────────────────────────┐
│  brands/<id>/          Native + store metadata, assets  │
│  src/brands/<id>/      JS config, theme, logos, flags   │
└───────────────────────────┬─────────────────────────────┘
                            │
          ┌─────────────────┴─────────────────┐
          ▼                                   ▼
   Android productFlavors              iOS schemes + xcconfig
   (kliq / acme)                       (kidsCase-kliq / acme)
          │                                   │
          └─────────────┬─────────────────────┘
                        ▼
              NativeModules.BrandConfig
                        │
                        ▼
              resolveBrandId() → brand registry
              (tema, feature flag, API, storage prefix)
```

### Kaynaklar

| Katman | Konum | Ne tutar |
| --- | --- | --- |
| Native meta | `brands/<id>/native.json` | displayName, bundleId, urlScheme |
| Store meta | `brands/<id>/store.json` | mağaza / destek URL’leri |
| Env örneği | `brands/<id>/.env.example` | API / analytics placeholder |
| Native assets | `brands/<id>/native/ios/…` | AppIcon, Splash (iOS sync) |
| Android res | `android/app/src/<id>/` | splash, ikon, `colors.xml`, strings |
| JS brand | `src/brands/<id>/` | `config`, `theme`, `assets`, `env` |

### Runtime çözümleme

1. **Native** `BrandConfig` modülü (`BuildConfig.BRAND_ID` / iOS plist) kaynak doğruluk.
2. Yoksa / test’te `src/brands/activeBrandId.ts` ( `set-brand` üretir ).
3. `brandRegistry[BRAND_ID]` → tema, feature flag, mock/API, deep link, storage prefix.

```ts
import { brand, hasFeature, brandStorageKey } from '@/brands';

brand.displayName;
hasFeature('westernUnion');
brandStorageKey('session');
```

### Feature flag’ler

`src/brands/<id>/config.ts` içinde:

| Flag | kliq | acme |
| --- | --- | --- |
| `promoCarousel` | ✓ | ✓ |
| `westernUnion` | ✓ | ✗ |
| `fastTransfers` | ✓ | ✓ |
| `parentApprovals` | ✓ | ✓ |

Şu an her iki markada da `useMocks: true` — API çağrıları `src/shared/mock-data` üzerinden gider. Canlı API için `useMocks: false` ve `env.apiBaseUrl` ayarlanır.

---

## Proje yapısı

```
kidsCase/
├── brands/                 # Marka native meta + iOS asset kaynakları
├── scripts/
│   ├── set-brand.js        # Aktif markayı seç / senkronla
│   ├── run-brand.js        # set-brand + run-android/ios
│   └── release-brand.js    # Android release APK
├── src/
│   ├── brands/             # JS brand registry, temalar, feature’lar
│   ├── domains/            # Özellik alanları
│   │   ├── wallet/
│   │   ├── family/
│   │   ├── cards/
│   │   ├── transactions/
│   │   ├── permissions/
│   │   └── notifications/
│   └── shared/             # tema, i18n, API, store altyapısı, hooks
├── android/app/src/
│   ├── main/               # Ortak native kod
│   ├── kliq/               # kliq flavor resources
│   └── acme/               # acme flavor resources
├── ios/
│   ├── Config/             # Brand.xcconfig (üretilir)
│   └── …/xcschemes/        # kidsCase-kliq, kidsCase-acme
└── .github/workflows/      # Mobile CI
```

Domain’ler ekran + store + api şeklinde ayrılır; ortak UI / servisler `src/shared` altındadır. Path alias: `@/…` → `src/…`.

---

## Yeni marka ekleme

Örnek: `nova`

1. **`brands/nova/`**
   - `native.json`, `store.json`, `.env.example`
   - `native/ios/AppIcon.appiconset`, `SplashImage.imageset`
2. **`src/brands/nova/`**
   - `config.ts`, `theme.ts`, `assets.ts`, `env.ts`, `index.ts`
   - `registry.ts` ve `BRAND_IDS` listesine ekle
3. **Android**
   - `productFlavors { nova { … } }` (`android/app/build.gradle`)
   - `android/app/src/nova/res/…` (splash, ikon, `splash_background`, strings)
   - `run-brand.js` / `release-brand.js` / CI matrix’e ekle
4. **iOS**
   - `kidsCase-nova` scheme
   - `set-brand.js` `ALLOWED` listesine `nova`
5. **npm scripts**
   - `android:nova`, `ios:nova`, `brand:nova`, `android:release:nova`

---

## Release / imzalama

### Android (yerel)

1. Keystore dosyalarını `android/keystore/` altına koy (gitignored).
2. Örneği kopyala:

```bash
cp android/keystore.properties.example android/keystore.properties
```

3. Markaya göre şifre / alias doldur.

4. Build:

```bash
npm run android:release:kliq
npm run android:release:acme
```

Çıktı: `android/app/build/outputs/apk/<brand>/release/`

Keystore yoksa release build debug keystore’a düşebilir; mağaza yüklemesi için gerçek imza zorunlu.

CI’da aynı değerler env / secrets ile verilir:

- `KLIQ_STORE_FILE`, `KLIQ_STORE_PASSWORD`, `KLIQ_KEY_ALIAS`, `KLIQ_KEY_PASSWORD`
- `ACME_STORE_FILE`, `ACME_STORE_PASSWORD`, `ACME_KEY_ALIAS`, `ACME_KEY_PASSWORD`

### iOS

Xcode’da ilgili scheme (`kidsCase-kliq` / `kidsCase-acme`) + doğru signing team / provisioning ile Archive.

---

## CI

`.github/workflows/mobile-ci.yml`

1. **Lint & Typecheck** — `npm ci` → `brand:kliq` → `lint`
2. **Android matrix** — `kliq` ve `acme` için `assemble*Release`, APK artifact upload

Tetikleme: `main`, `multibranding-structure` push ve tüm PR’lar.

---

## Sık kullanılan komutlar

```bash
npm start                 # Metro
npm run android:acme      # Acme Android debug
npm run ios:kliq          # Kliq iOS
npm run brand:acme        # Sadece brand senkronu
npm run lint              # ESLint
npm test                  # Jest
npm run android:release:acme
```

---

## Sorun giderme

| Belirti | Ne bak |
| --- | --- |
| Yanlış logo / tema | Doğru script ile mi çalıştırdın? (`android:acme` vs `android`) · Metro cache: `npm start -- --reset-cache` |
| Native ≠ JS brand uyarısı | `resolveBrandId` native’i tercih eder; `npm run brand:<id>` ile JS’i hizala |
| Android splash düz renk | `android/app/src/<brand>/res/values/colors.xml` → `splash_background` splash kenar rengiyle aynı olmalı |
| iOS ikon/splash eski | `npm run brand:<id>` (asset sync) sonra clean build |
| Signing hatası | `keystore.properties` veya CI secrets; örnek: `android/keystore.properties.example` |
| Pod / native bağımlılık | `bundle exec pod install --project-directory=ios` |

Genel RN sorunları için: [React Native Troubleshooting](https://reactnative.dev/docs/troubleshooting).

---

## Lisans

Private — tüm hakları saklıdır.
