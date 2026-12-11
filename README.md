# kidsCase

React Native (**0.88**) white-label aile / çocuk cüzdan uygulaması. Tek kod tabanından birden fazla marka (ör. **kliq**, **acme**) üretilir.

| | |
|---|---|
| Marka kaynakları | `brands/<slug>/` |
| Native overlay | `brands/<slug>/native/` → `brand:sync` / `brand:use` ile platforma kopyalanır |
| Aktif marka | `.brand` + `src/shared/brand/activeBrand.json` |

---

## 1. Gereksinimler

| Araç | Not |
|------|-----|
| Node.js | `>= 22.11` |
| npm | Node ile birlikte |
| Android | Android Studio, SDK, emülatör veya cihaz ([RN environment setup](https://reactnative.dev/docs/set-up-your-environment)) |
| iOS (yalnızca macOS) | Xcode, CocoaPods, Simulator veya cihaz |
| Ruby / Bundler | iOS Pod’ları için (`bundle install`) |

---

## 2. Kurulum

Repo kökünde:

```sh
# 1) Bağımlılıklar
npm install

# 2) iOS native bağımlılıklar (macOS)
cd ios
bundle install
bundle exec pod install
cd ..
```

> `pod install`’ı `ios/` klasöründen çalıştırın. Android için ayrı bir “pod” adımı yoktur; Gradle ilk build’de çözer.

Kurulum sonrası varsayılan / son kullanılan marka `.brand` dosyasındadır. İlk kez açıkça seçmek için:

```sh
npm run brand:use -- kliq
# veya
npm run brand:use -- acme
```

---

## 3. Çalıştırma

Her zaman **iki süreç** gerekir: Metro (JS bundler) + native run.

### 3.1 Metro’yu başlat

```sh
npm start
```

Marka değiştirdikten sonra cache’li tema/metin kalmasın diye:

```sh
npm start -- --reset-cache
```

Metro açık kalsın; native komutları **ayrı bir terminalde** çalıştırın.

### 3.2 Markaya göre çalıştır (önerilen)

Bu script’ler sırasıyla `brand:use` → native sync → uygulamayı açar.

| Komut | Ne yapar |
|-------|----------|
| `npm run android:kliq` | kliq flavor (`kliqDebug`), `com.kliq.kidsCase` |
| `npm run android:acme` | acme flavor (`acmeDebug`), `com.acme.kidsCase` |
| `npm run ios:kliq` | scheme `kidsCase-kliq` (uninstall + DerivedData temizliği dahil) |
| `npm run ios:acme` | scheme `kidsCase-acme` (aynı temizlik) |

Örnek:

```sh
# Terminal A
npm start

# Terminal B — Android
npm run android:acme

# veya Terminal B — iOS
npm run ios:acme
```

### 3.3 Aktif marka ile çalıştır

Önce markayı sabitleyip sonra generic script:

```sh
npm run brand:use -- acme
npm run android    # son / .brand markası
npm run ios
```

### 3.4 Xcode ile (iOS)

1. `ios/kidsCase.xcworkspace` açın (`.xcodeproj` değil).
2. Scheme seçin: `kidsCase-kliq` veya `kidsCase-acme`.
3. Simulator / cihaz seçip Run.

Bundle id ve display name `ios/Config/Active.xcconfig` üzerinden gelir (`brand:use` sonrası güncellenir).

### 3.5 Android APK / assemble

```sh
npm run android:build -- kliq Debug
npm run android:build -- acme Debug
npm run android:build -- acme Release
```

### 3.6 Çalıştırma notları

- **Splash / icon** native taraftan gelir; **tema / metin** JS (`activeBrand.json`) üzerinden gelir.
- Marka değişince Metro’yu `--reset-cache` ile yeniden başlatın.
- iOS’ta her markanın kendi splash asset’i vardır: `SplashImage_kliq` / `SplashImage_acme` (paylaşılan launch görseli yok).
- `npm run ios:<slug>` önceki kurulumu siler ve DerivedData / launch snapshot temizler — yanlış splash cache’ini önlemek için bilerek böyledir.
- `kliq` ve `acme` farklı `applicationId` / bundle id kullanır; aynı cihazda yan yana durabilir.

---

## 4. Marka yönetimi

### Mevcut markalar

| Marka | App adı | Android / iOS id | Tema |
|-------|---------|------------------|------|
| `kliq` | kidsCase | `com.kliq.kidsCase` | yeşil / mint |
| `acme` | Acme Kids | `com.acme.kidsCase` | turuncu (örnek tenant) |

### Aktif markayı değiştirme

```sh
npm run brand:use -- kliq
npm run brand:use -- acme
```

`brand:use` şunları yapar:

1. JS: `ACTIVE_BRAND_SLUG` + `activeBrand.json`
2. `.brand` işaretçisi
3. Android flavor `res` + iOS asset / LaunchImages / `Active.xcconfig` sync

Sadece native dosyaları yeniden sync (slug değişmeden):

```sh
npm run brand:sync
```

### npm script özeti

| Script | Açıklama |
|--------|---------|
| `npm start` | Metro bundler |
| `npm run android` / `ios` | Aktif (`.brand`) marka |
| `npm run android:kliq` / `android:acme` | Marka seç + Android çalıştır |
| `npm run ios:kliq` / `ios:acme` | Marka seç + iOS çalıştır |
| `npm run brand:use -- <slug>` | Aktif marka + native sync |
| `npm run brand:sync` | Native sync |
| `npm run brand:scaffold -- <slug>` | Yeni marka otomasyonu — teknik iskelet kurar (aşağıda §6) |
| `npm run android:build -- <slug> <Debug\|Release>` | Gradle assemble |
| `npm test` | Jest |
| `npm run lint` | ESLint |

---

## 5. White-label teslim modeli

Bu ürün **kaynak kod satışı değildir**. Tek kod tabanı bizde kalır; müşteriye markalı uygulama (store build) ve işletme hizmeti sunulur. Müşteriye özel her şey `brands/<slug>/` altında config + asset olarak tutulur.

| Taraf | Sorumluluk |
|-------|------------|
| **Müşteri** | Marka kiti (aşağıdaki checklist), store hesabı veya yayın onayı, API / ortam bilgisi |
| **Biz** | Brand pack entegrasyonu, build, TestFlight / Play internal → production, güncelleme ve bakım |

### Müşteriden talep edilenler (Brand Intake)

Eksiksiz paket gelmeden yeni tenant açılmaz. Tüm dosyaları tek klasörde (ör. `BrandKit-<Firma>/`) toplayın.

#### 1. Kimlik ve metin

| Alan | Örnek / not |
|------|-------------|
| Uygulama adı (TR + EN) | Store ve cihaz üzerinde görünen ad |
| Kısa slogan / store özeti | 1–2 cümle |
| Yasal unvan | Copyright / listing |
| Destek e-posta, web, privacy policy URL | Store zorunlu alanlar |
| Dil seti | En az `tr` / `en` marka metinleri (`brandName`, `kidsName`, …) |

#### 2. Teknik kimlik

| Alan | Örnek / not |
|------|-------------|
| Android `applicationId` | `com.firma.kids` — benzersiz olmalı |
| iOS bundle id | `com.firma.kids` — Apple Developer’da kayıtlı |
| Yayın modeli | Müşteri kendi Apple / Google hesabı **veya** bizim managed publish |

#### 3. Görseller

| Asset | Spesifikasyon |
|-------|----------------|
| Logo | PNG veya SVG, şeffaf zemin tercih |
| App icon | **1024×1024** PNG (yuvarlak maske uygulama; güvenli alan içinde logo) |
| Splash | Full-bleed dikey PNG; mümkünse `@1x` / `@2x` / `@3x` (ör. 375×812, 750×1624, 1125×2436). Düz renk yetmez — logo + artwork görünür olmalı |
| Store görselleri | (Opsiyonel) ekran görüntüleri, feature graphic |

#### 4. Marka / UI

| Alan | Not |
|------|-----|
| Ana renkler | Primary, accent, splash letterbox (hex) |
| Font | Özel font varsa dosya + **lisans** |
| Özellik bayrakları | Örn. kartlar / aile / makbuz (`features`) |

#### 5. Backend ve ortam

| Alan | Not |
|------|-----|
| Production API base URL | `brand.json` → `apiBaseUrl` |
| Test / staging URL | Varsa |
| Client id / API key | Güvenli kanal; chat veya e-posta eki değil |
| Hosting | API müşteride **veya** bizde (sözleşmede netleştirilir) |

#### 6. Store ve operasyon

| Alan | Not |
|------|-----|
| Store kısa + uzun açıklama | TR / EN |
| Anahtar kelimeler | App Store |
| İçerik / yaş rating cevapları | Play / App Store anketleri |
| Yetkili onaylayan kişi | Tek muhatap |
| Hedef yayın tarihi | |
| Test kullanıcıları | E-posta / cihaz (TestFlight, internal track) |

### Bizim teslimatımız (müşteriye)

Kaynak kod ve private key’ler **verilmez**. Teslim edilenler:

1. Test build (TestFlight ve/veya Play internal testing)
2. Production store listing (anlaşılan hesap üzerinden)
3. Markaya özel uygulama kimliği (ayrı bundle / `applicationId`)
4. Kararlaştırılan SLA kapsamında güncelleme ve destek

Örnek brand pack (bizim tarafta): `brands/<slug>/` — şablon: `brands/_template/`.

---

## 6. Yeni marka ekleme (geliştirici)

### Otomasyon ne işe yarar? (`brand:scaffold`)

Yeni bir müşteri / marka geldiğinde teknik kurulumu **tek komuta** indirir.  
Elle 6–7 dosyaya dokunmak yerine iskeleti script üretir; sen Brand Intake’teki görsel ve metinleri doldurursun.

| | |
|---|---|
| **Amaç** | Yeni tenant ekleme süresini ve unutulan flavor/scheme hatalarını azaltmak |
| **Yapar** | Klasör, registry, Android flavor, iOS scheme, npm script, Xcode splash/launch kayıtları, ilk `brand:use` sync |
| **Yapmaz** | Gerçek logo / splash / renk / API / store metinleri — bunlar müşteri Brand Intake’ten gelir |
| **Placeholder** | Icon/splash yoksa geçici olarak **kliq** kopyalanır; yayın öncesi mutlaka değiştir |

```sh
npm run brand:scaffold -- <slug>
# örn.
npm run brand:scaffold -- nordic --bundle-id com.nordic.kids --name "Nordic Kids"
```

Komutun adım adım yaptığı işler:

1. `brands/_template` → `brands/<slug>/` kopyalar; `brand.json` + `ios.xcconfig` slug/bundle/name ile doldurulur  
2. `src/shared/brand/resolveBrand.ts` registry’ye import ekler  
3. `android/app/build.gradle` — `productFlavors` + `debuggableVariants`  
4. iOS scheme: `kidsCase-<slug>.xcscheme`  
5. `package.json` — `android:<slug>` / `ios:<slug>`  
6. Eksikse native icon/splash için kliq placeholder  
7. `brand:use` çalıştırır (native sync)  
8. Xcode `project.pbxproj` — `LaunchScreen_<slug>` + `LaunchImages` PNG kayıtları  

Sonra:

```sh
# 1) brands/<slug>/ altında Brand Intake’i uygula (logo, splash, tema, API, copy)
npm run brand:use -- <slug>
npm start -- --reset-cache
npm run ios:<slug>       # veya android:<slug>
```

### Elle (scaffold kullanmadan)

1. `cp -R brands/_template brands/<slug>` ve dosyaları doldur  
2. `resolveBrand.ts` registry  
3. `android/app/build.gradle` flavor + `debuggableVariants`  
4. iOS scheme `kidsCase-<slug>`  
5. `package.json` script’leri  
6. `npm run brand:use -- <slug>`

---

## 7. Proje yapısı

Kaynak / üretilen ayrımı: [`brands/README.md`](brands/README.md).

```
brands/                 # SOURCE OF TRUTH (edit here)
  kliq/  acme/  _template/
src/
  domains/              # markadan bağımsız özellikler
  shared/brand/         # getBrand, activeSlug, hideNativeSplash
android/app/src/
  main/                 # ortak native
  kliq/  acme/          # GENERATED flavor overlay (brand:sync)
ios/
  Config/Active.xcconfig          # GENERATED
  kidsCase/LaunchImages/          # GENERATED loose splash PNGs
  kidsCase/LaunchScreen_*.storyboard  # GENERATED
scripts/
  set-brand.js  sync-brand-native.js  run-brand.js
```

---

## 8. Splash sözleşmesi

Splash **düz marka rengi değildir** — logo + artwork görünmeli.

1. **LaunchScreen** → `SplashImage_<slug>` (loose PNG: `ios/kidsCase/LaunchImages/`)
2. **Native overlay** → aynı görsel (JS hydrate olana kadar)
3. **`hideNativeSplash()`** → ilk gerçek ekran boyanınca kalkar

iOS LaunchScreen asset catalog’dan görsel çekemeyince sadece zemin rengi kalır; bu yüzden splash PNG’leri catalog dışında da bundle’a konur.

---

## 9. Notlar

- **kliq** storage prefix’i `kidsCase` olarak kaldı; mevcut cihaz verisi silinmez.
- **acme** ayrı storage (`acmeKids`) kullanır.
- API şu an mock (`mock://…`); canlı URL `brands/<slug>/brand.json` → `apiBaseUrl`.

---

## 10. Troubleshooting

Genel RN: [React Native Troubleshooting](https://reactnative.dev/docs/troubleshooting).

| Belirti | Ne yap |
|---------|--------|
| Yanlış app adı / renk / tema | `npm run brand:use -- <slug>` + `npm start -- --reset-cache` |
| Android flavor yok | `productFlavors` ve `debuggableVariants` |
| iOS bundle id yanlış | `ios/Config/Active.xcconfig` → doğru `brands/<slug>/ios.xcconfig` |
| iOS boş yeşil/turuncu veya eski marka splash | `npm run ios:<slug>` (uninstall + DerivedData + snapshot temizliği) |
| Pod / native build hatası | `cd ios && bundle exec pod install` |
| Metro eski bundle | `npm start -- --reset-cache` |
