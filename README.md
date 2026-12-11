# kidsCase

React Native (**0.88**) aile / çocuk cüzdan uygulaması. Domain tabanlı mimari; mock API ile uçtan uca demo akış.

| | |
|---|---|
| Framework | React Native CLI `0.88` · React `19` · TypeScript |
| Navigasyon | React Navigation 7 (stack + tabs) |
| State | Zustand + Immer + AsyncStorage |
| Stil | StyleSheet + theme token’lar · light/dark |
| i18n | i18next (`tr` / `en`) |
| Node | `>= 22.11` |

---

## 1. Kurulum ve çalıştırma

Önkoşullar: [React Native environment setup](https://reactnative.dev/docs/set-up-your-environment) (Xcode / Android Studio).

```sh
npm install

# iOS (macOS)
bundle install
bundle exec pod install --project-directory=ios

# Metro
npm start

# Ayrı terminal
npm run ios
# veya
npm run android
```

Ek: `npm test` · `npm run lint`

### Yapı branch’lerinde çalıştırma

| Branch | Çalıştırma farkı |
|--------|------------------|
| `main` | Yukarıdaki komutlar |
| `multi-tenant-structure` | Aynı komutlar; ilk açılışta demo tenant ile otomatik login |
| `white-label-structure` | `npm run brand:use -- kliq\|acme` → `npm run ios:kliq` / `android:acme` vb. |
| `multibranding-structure` | `npm run brand:kliq\|acme` → `npm run ios:kliq` / `android:acme` vb. |

Marka değişince: `npm start -- --reset-cache`

---

## 2. Mimari kararlar ve teknoloji seçimleri

### Klasör yapısı

```
src/
  app/navigation/     # Root stack + ana tab’lar
  domains/            # family, wallet, cards, transactions, permissions, notifications
  shared/             # UI kit, theme, i18n, services, store altyapısı
```

Domain’ler ekran + store taşır; ortak UI/API/tema `shared`’da kalır. Path alias: `@/` → `src/`.

### Neden bu stack?

| Alan | Seçim | Kısa gerekçe |
|------|--------|--------------|
| Framework | RN CLI (Expo değil) | PDF, Share, WebView gibi native modüller için bare workflow |
| State | Zustand + persist | Az boilerplate; mock API store’lara yazıyor; demo state restart sonrası kalıyor |
| Stil | StyleSheet + token + `ms`/`sp` | Ek CSS runtime yok; dark mode ve tipografi tutarlı |
| Animasyon | RN `Animated` + PanResponder | Reanimated bağımlılığı olmadan skeleton, swipe, sheet yeter |
| Form | Formik + Yup | Add Child doğrulama (TCKN, GSM) |
| HTTP | axios + mock adapter | Gerçek API’ye geçişte ekranları bozmadan adapter swap |

### Yapısal alternatifler (ayrı branch’ler)

Aynı base üzerinde üç paralel deney; birbirinin devamı değil. **Brand** = hangi uygulama/görünüm (build-time). **Tenant** = hangi kurumun datası (runtime).

| Branch | Ne çözüyor |
|--------|------------|
| `white-label-structure` | `brands/<slug>/` paketleri; Android flavor + iOS scheme; tema/copy/splash per marka; scaffold tooling |
| `multibranding-structure` | Native `BRAND_ID` source of truth; `src/brands/` registry; feature flag ile marka farkı |
| `multi-tenant-structure` | Login sonrası tenant; AsyncStorage ve mock seed izolasyonu; `AuthGate` |

---

## 3. Alınan inisiyatifler ve varsayımlar

Figma ve görev dokümanında net tanımlanmayan noktalarda, production-ready bir ürün gibi davranacak şekilde tamamlanan kararlar:

### Varsayımlar

- **Oturum modeli (`main`)** — Uygulama, ebeveynin bankacılık uygulamasına zaten giriş yapmış haliyle açılır; ayrı login akışı tasarlanmadı.
- **Veri kaynağı** — Backend yok; tüm okuma/yazma mock servis + yerel persist üzerinden yürür. Servis yüzü gerçek HTTP’ye geçişe uygun bırakıldı.
- **Navigasyon kabuğu** — Ana ekran (Home) ve alt tab’lar case’in giriş yüzeyi; Aile akışına İşlemler hub üzerinden ulaşılır.

### Ürün / UX

- **Asenkron durumlar** — Skeleton, `ErrorState` + yeniden dene, empty state’ler; ilk açılışta store hydration bitene kadar bootstrap loader.
- **Dirty-state koruması** — Add Child, Permissions ve Removed Members’ta kaydedilmemiş değişiklik varken çıkış / swipe-back / fiziksel geri engellenir (`useDiscardGuard`).
- **Klavye deneyimi** — Formlarda `KeyboardAvoidingView`, iOS “Tamam” accessory, klavye açıkken footer gizleme.
- **Erişilebilirlik** — Kritik kontrollerde `accessibilityRole` / label / state; dekoratif öğeler screen reader’dan gizlenir.
- **Tema ve dil** — Light/dark token sistemi + TR/EN i18n; tercihler Profile’dan değiştirilir ve persist edilir.
- **Onay görünürlüğü** — Figma’da Home’da aksiyon yüzeyi olmadığı için bekleyen harcamalar için Home özet kartı + `PendingApprovals` listesi eklendi (kaçırılmaması gereken ebeveyn kararı).
- **Bildirim kutusu** — Toast dışında inbox: swipe-to-delete, pull-to-refresh, sayfalama, hepsini okundu işaretleme.
- **Dekont** — İşlem detayından HTML → PDF önizleme ve native paylaşım.
- **Profil yüzeyi** — Bottom sheet ile Kliq ID / IBAN kopyala-paylaş, tema ve dil geçişi.

### İş kuralları

- **Doğrulama** — Formik + Yup; TCKN checksum, GSM formatı, ülke koduna göre uzunluk.
- **Aile yaşam döngüsü** — Maksimum çocuk limiti, duplicate kayıt engeli, kaldırılan üyelerden yeniden ekleme, hesap kapatma/açma (bakiye / bloke kuralları).
- **Yetkiler** — Master toggle, bağımlı izinler, kritik açılışlarda onay uyarısı, dirty state’e bağlı Kaydet, başarı snackbar’ı.
- **Harcama onayı** — `requiresParentAction` işlemlerinde Onayla / Reddet; kuyruk boşalınca Pending ekranından otomatik çıkış.

### Mimari / teknik

- **Domain modülleri** — `domains/*` + `shared` ayrımı; path alias `@/`.
- **Mock API katmanı** — axios `mock://` adapter, yapay gecikme (~500 ms), store-backed mutation’lar; ekranlar servis API’sine bağlı.
- **Persist + şema** — Zustand persist, AsyncStorage legacy uyumu, domain store’larda şema versiyonu / migration.
- **Tutarlı veri yenileme** — `useServiceQuery`, focus’ta soft refresh, mutation sonrası revision ile bağımlı ekranların güncellenmesi.
- **İçerik kodları** — Mock JSON dil-bağımsız kod taşır; etiketler i18n üzerinden çözülür.
- **Testler** — TCKN/GSM, receipt PDF, i18n, API hataları, transaction filtreleri için birim testleri.

### Figma / brief dışı eklenen yüzeyler

| Tür | Eklenenler |
|-----|------------|
| Ekranlar | `Notifications`, `PendingApprovals`, `RemovedMembers`, `ParentDetail`, `ChildDetail`, `History` (İşlemler hub), üst seviye `Transactions` |
| Overlay / bileşen | `ProfileModal`, `ReceiptPreviewModal`, `TransactionFilters`, ülke kodu picker, üye ekleme seçimi (yeni / kaldırılmış), onay/discard modalları, Snackbar |
| Branch | `multi-tenant-structure` üzerinde `SignIn` + `AuthGate` |

### Ölçeklenebilirlik deneyleri (ayrı branch’ler)

- **White-label / multibranding** — Tek codebase’den `kliq` / `acme` native flavor & scheme; marka tema, copy, splash ve bundle id ayrımı. In-app marka değiştirme yok (build-time seçim).
- **Multi-tenant** — Tenant, client picker’dan değil login session’dan gelir; AsyncStorage ve mock seed izolasyonu. `AUTO_SIGN_IN` yalnızca geliştirme kolaylığı içindir.

---

## Troubleshooting

Genel RN sorunları için: [Troubleshooting](https://reactnative.dev/docs/troubleshooting).
