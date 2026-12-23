# Zikirmatik (Dhikr Counter)

Windows için **Tauri v2**, **React**, **TypeScript**, **Tailwind CSS** ve **Zustand** ile geliştirilmiş hafif, modern ve açık kaynaklı masaüstü zikirmatik uygulaması.

## İndir (Windows — Kurulumsuz)

En güncel sürümü kurulum yapmadan indirip doğrudan çift tıklayarak çalıştırabilirsiniz:

- **[`zikirmatik.exe` Doğrudan İndir (Tek Dosya Portable)](https://github.com/bedirhanald/zikirmatik/releases/latest/download/zikirmatik.exe)**
- **[Tüm Sürümler ve ZIP Paketleri (Releases)](https://github.com/bedirhanald/zikirmatik/releases/latest)**

> Windows SmartScreen *"Windows bilgisayarınızı korudu"* uyarısı gösterirse **Ek bilgi → Yine de çalıştır** seçeneğiyle açabilirsiniz.

## Özellikler

- **Windows 11 Estetiğinde Koyu Tema:** Slate/zinc tonları ve zümrüt yeşili vurgulu sade arayüz.
- **Çoklu Dil Desteği (`Türkçe`, `English`, `العربية` RTL):** İlk açılışta dil seçimi ekranı, ayarlardan anında dil değiştirme ve sistem tepsisi menüsü dahil tam yerelleştirme (`app-settings.json`).
- **Dairesel SVG Sayaç (`CounterRing.tsx`):** Hedefe göre dolan ilerleme halkası, hedefe ulaşıldığında görsel parlama (`pulse`) animasyonu ve sentezlenmiş yumuşak bildirim tonu.
- **Sıfır Gecikmeli Web Audio Sesleri:** Harici `.wav` dosyasına ihtiyaç duymadan üretilen mekanik "tık" sesi ve hedef zili.
- **Zikir Profilleri ve Kalıcı Kayıt (`useDhikrStore.ts`):**
  - Varsayılanlar: `Sübhanallah (33)`, `Elhamdülillah (33)`, `Allahu Ekber (33)`, `Serbest Zikir (Hedefsiz)`.
  - Özel zikir ekleme/silme, aktif sayacı sıfırlama ve günlük toplam takibi.
  - `@tauri-apps/plugin-store` ile yerel `dhikr-data.json` dosyasına otomatik kayıt.
- **Günlük, Aylık ve Yıllık İstatistikler (`StatsModal.tsx`):** Grafikli dönem görünümü, zikir bazlı dağılım, tüm zamanlar toplamı ve günlük seri takibi.
- **Global Kısayol (`useGlobalHotkey.ts`):** Varsayılan `Ctrl+Alt+Z` kısayolu uygulama arka planda veya sistem tepsisindeyken bile aktif zikri `+1` artırır. Ayarlardan açılıp kapatılabilir.
- **Mini Widget Modu (`MiniWidgetBar.tsx`):** Tek tıkla `220x110`, çerçevesiz, her zaman üstte ve sürüklenebilir mini moda geçiş.
- **Ezan Vakitleri, Hatırlatma & Ezan Sesi (`PrayerPanel.tsx`, `usePrayerTimes.ts`):**
  - Türkiye'nin **81 ili** için Diyanet hesaplama yöntemi (`method=13`, AlAdhan API) ile günlük vakitler ve çevrimdışı önbellek (`prayer-data.json`).
  - Vakit girdiğinde Windows yerel bildirimi (`@tauri-apps/plugin-notification`), isteğe bağlı **vakit öncesi hatırlatma** (5 / 10 / 15 / 30 dk kala) ve dakika düzeltme (±15 dk).
  - İsteğe bağlı uyarı türü: **Yalnızca Bildirim**, **Kısa Ton** veya **Ezan Sesi** (dahili CC0 `ezan.ogg` veya kullanıcının yüklediği özel MP3/WAV/OGG dosyası).
- **Windows Sistem Tepsisi (`tray.rs`):** Sol tıkla pencereyi öne getirir; sağ tık menüsünde **Göster / Gizle** ve **Çıkış** yer alır. **Ayarlar → Arka Planda Çalış** seçeneğiyle `X` butonuna basıldığında sistem tepsisine küçülme veya uygulamayı tamamen kapatma arasında seçim yapılabilir.

## Geliştirme ve Derleme

```powershell
# Bağımlılıkları yükle
npm install

# Geliştirme modunda çalıştır
npm run tauri dev

# Kurulumsuz (tek dosya portable) MSVC release derlemesi
$env:RUSTUP_TOOLCHAIN="stable-x86_64-pc-windows-msvc"
npm run tauri build -- --no-bundle
```

> **Portable dağıtım:** `stable-x86_64-pc-windows-msvc` hedefiyle derlendiğinde `WebView2Loader` statik gömülür ve `src-tauri/target/release/zikirmatik.exe` (veya `release-portable/zikirmatik.exe`) hiçbir `.dll` gerektirmeden tek dosya olarak çalışır.
