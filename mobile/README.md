# BILVION Focus — Android

Capacitor 9.2.0 ile mevcut 58 çalışma alanını Android'e taşıyan yerel uygulama paketi. Android kaynakları her kurulumda sabitlenmiş Capacitor şablonundan üretilir; `web/` içindeki PWA kaynakları değiştirilmez.

## Android 1.8.0 önizlemesi

- Telefon ana ekranı: odak sayacı, günlük hedef, PDF çalışma, sözlü prova, deneme ve notlara hızlı erişim.
- Alt gezinme: Bugün, Plan, Kaynaklar, Tekrar, Menü. Türkçe karakter ve günlük terimlerle menü araması.
- Koyu/açık tema, büyük dokunma alanları, güvenli ekran boşlukları.
- Android'e özgü uygulama ikonu, açılış teması, geri düğmesi akışı ve uygulama arka plan/ön plan yaşam döngüsü.
- Yerel APK, 70 çekirdek ve 2 geç yüklenen varlığı paketler. PWA service worker'a veya barındırılan sayfaya bağımlı değildir; sistem doğrulaması gerçek dosyaların SHA-256 değerlerini kontrol eder.
- Mikrofon için Android izin tanımları eklidir. Kullanıcı izni, fiziksel cihazdaki WebView ve ses kalitesi ayrıca sınanmalıdır.
- Android sistem otomatik yedeği kapalıdır; uygulamadaki açık yedek dışa/içe aktarma araçları kullanılabilir. Ağ üzerinden düz metin HTTP kapalıdır.


### Kişiselleştirilebilir ana ekran ve analiz

- Hızlı erişim → **Düzenle**: 12 gerçek çalışma aracından dört kısayol seç, sırayı kendin belirle. Aynı aracı seçmek konumları değiştirir; seçim cihazda saklanır.
- **Odak analizi**: son 7 veya 30 takvim gününde tamamlanan odak süresi, önceki eşit dönemle fark, seans sayısı, aktif gün, gün serisi, günün hedefi, en çok çalışılan görev ve günlük süreler. Veri yoksa demo gösterilmez. Mükerrer kimlikli, geçersiz tarih/süreli veya gelecekteki kayıtlar hesaba katılmaz.
- **Bugünün planı**: mevcut takvimdeki tamamlanan bloklar ve süreleri, sıradaki tamamlanmamış blok ve bugüne doğrudan geçiş. Takvimde yapılan değişiklikler ana ekrana yansır.
- Yeni paneller açık/koyu temada, küçük ekranlarda ve İngilizce/Türkçe profillerde kullanılabilir. Hızlı erişim ve analiz aralığı Android'e özel yerel tercihlerdir.

### 1.8.0 — yayın adayı: günlük çalışma ve yerel veri kontrolü

- Gerçek 1.7.0 Android API 37 denetimi: 166/166 çekim, 0 çekim hatası.
- Beş kategorili menüde dört temel bölüm ve altı ek çalışma aracı bulunur. 18 bağlantısız, deneysel veya yinelenen sayfa menü ve genel sayfa aramasından çıkarıldı; 58 çalışma görünümü, kayıtlar ve eski veri formatları korunur.
- Ana ekranda yinelenen katalog, oyunlaştırılmış evren, klasik özetler ve boş grafik kaldırıldı. Odak sayacı, hedef, görevler, plan, kısayollar ve gerçek analiz kalır; odak sesleri isteğe bağlı açılır.
- Yeni veya boş çalışma alanına modal olmayan, kalıcı olarak kapatılabilir başlangıç adımları eklendi. Görev ve kaynak işlemleri gerçek formlara yönlendirir. Boş tekrar merkezi kart ve soru eklemeyi önerir; kayıt oluştuğunda gerçek tekrar merkezi açılır.
- Profil ve gizlilik sayfasında yerel veri, mikrofon/bildirim kullanımı, yedekleme ve silme açıklamaları bulunur. Hesap/uzaktan AI erişimi bu sürümde sunulmaz.
- Menü araması Türkçe karakter ve anahtar sözcüklere duyarlıdır. Genel kayıt araması da kullanıcı verilerini korur ve kaldırılmış sayfaları menü sonucu olarak göstermez. Yerel geri dönüş kopyaları yedek ekranından açılabilir.
- Açık/koyu tema ve sabit kapatma başlığı, küçük Android ekranları için büyük dokunma alanları. Alt gezinme (Bugün, Plan, Kaynaklar, Tekrar, Menü) değişmez.
- Çekim aracı 79 ana/alt bölüm × iki tema + 8 menü durumu (varsayılan/açılmış/arama) = 166 hedef görüntü alır.

### 1.6.0 çalışma akışları

- 1.5.0 gerçek Android Studio emülatöründe 134 görüntüyle doğrulandı; koyu/açık sistem simgeleri okunuyor, yatay taşma veya çekim hatası yok.
- Ders kütüphanesi: kaynak listesi, tekli/toplu yükleme ve önizleme. Kaynak açılması veya kaydedilmesi önizlemeyi otomatik gösterir.
- Atlas: kaynak seçimi, gerçek PDF okuma ve not/arama. Kaynak açma, yer imi ve arama sonucu okuma sayfasına yönlendirir.
- Kitapçık: kaynak, oluşturma, sonuç ve arşiv. Sayfa aralığı araçları ve ikincil aktarmalar açılır bölümlerde; üretim ve arşiv açma sonucu gösterir.
- Odak kütüphanesi: canlı sayaç, ortam, süre ve masa/not bölümleri. Voyager: hedef, konular ve takvim ayrı bölümlerde.
- İnceleme: 58 ana çalışma alanı ve bütün alt bölümlerin iki tema görüntüleri; 412, 360, 320 CSS px düzen ölçümleri. 1.6.0 APK gerçek emülatörde 158/158 çekimle görüntü düzeyinde doğrulandı.

### 1.5.0 gerçek emülatör denetimine dayalı düzenleme

- Android API 37 emülatöründen 1.4.0 için 58 ana görünüm × iki tema (116 gerçek ADB ekran tamponu görseli) teslim alındı; 411×914 CSS px, 1080×2400 panel, 420 dpi. Çekim hatası ve belge yatay taşması yok.
- Koyu temada okunması zor olan native durum çubuğu simgeleri için FocusTools sistem çubuğu teması köprüsü; açık/koyu tema ve yaşam döngüsü değişiminde eşitleme.
- Ana ekranda hızlı erişim için ek boşluk kazanımı, tek satırlı başlık, alt menüde ikincil ekran etkin durumu.
- Ultra, APEX ve cihaz laboratuvarında dört erişilebilir bölüm seçimi; gerçek form ve kayıtlar korunur. Cihaz testini durdurma her bölümde erişilebilir.
- Uygulama sağlığı, yönetim ve çevrimdışı AI planlayıcısı için kalan web/hesap ifadeleri temizlendi.
- Emülatör çekim aracı artık alt bölümleri de tarar (1.5.0 hedef 134 PNG). Yeni APK'nın gerçek emülatörde yeniden çekilmesi ve native simge kontrastının görsel doğrulaması gereklidir.

### 1.4.0 mobil arayüz düzenlemesi
- Odaklanma veya duraklatılmış seans yoksa mini sayaç diğer çalışma alanlarında görünmez.
- Ana ekranda odak, hızlı erişim, bugünün planı, görev ve gerçek analiz ilk sırada. Ses, evren, ek rota ve eski istatistik kartları açılabilir bölümlerde durur; özgün kartlar ve ayarlar silinmez.
- Altı sık kullanılan aracı menünün başında gösteren çalışma masası; var olan 58 çalışma alanına aramayla ulaş.
- Görev, plan, kaynak, kart ve soru bankası için doğrudan mevcut formları açan kısayollar. Açık/koyu temada ortak başlık ve dokunma alanları.
- Bulut odası, grup, arkadaş, hesap yedeği ve eşitleme bağlantısı olmayan kontroller Android’de gösterilmez; yerel çalışma alternatiflerine yönlendirilir. Yerel yedek dosyası korunur.
- Android’e özgü cihaz ve bildirim ayarları. Web kurulum/izin/güncelleme düğmeleri yerine gerçek yerel işlemler.

### Android araçları ve Atlas okuma modu

- Hızlı erişim → Düzenle → Android araçları: ana ekran widget'ını ve dokunsal geri bildirimi ayrı ayrı aç/kapat. İkisi de ilk kurulumda kapalıdır.
- Gerçek Android AppWidget, yalnızca gün, bugünkü odak dakikası, günlük hedef ve seans sayısını cihaz içindeki özel native depoya alır. Görev adları ve notlar aktarılmaz. Kapatıldığında bu metrikler silinir. Widget'ı başlatıcının onayıyla veya ana ekrana uzun basarak ekle.
- Widget uygulama içindeki değişiklikler ve ön plana dönüşte güncellenir. Başlatıcının periyodik yenilemesi ve tarih değişikliği de desteklenir; yeni günde uygulama henüz açılmadıysa eski günü bugüne ait gibi göstermez. Sistem yenilemesi anlık garanti değildir.
- Android dokunsal geri bildirimi sistem tercihine uyar; odak, gezinme ve okuma düğmelerinde isteğe bağlıdır.
- Atlas'ta bir PDF veya metin açıp **Odaklı oku** ile kaynak, not ve menü bölmelerini gizle. PDF'de yakınlaştır/uzaklaştır/sığdır, sayfa seç ve yer imi kontrolleri korunur. Android geri tuşu önce okuma modundan çıkar; PDF'nin kendisi cihazda işlenir.
- Özgün PDF görüntüleme mevcut yerel PDF.js motorunu kullanır; taranmış PDF'de metin işleme sınırlı olabilir.

### Odak sayacı ve yerel bildirimler

- Sayaç, Android arka plandayken WebView zamanlayıcısına güvenmez: bitiş zamanı kalıcı olarak saklanır ve uygulama açıldığında mutlak zamandan hesaplanır.
- Çalışma ayarları → **Seans bildirimleri** ile isteğe bağlı olarak aç. Android bildirim izni yalnızca kullanıcı açma düğmesine bastığında istenir. Tam zamanlı alarm izni ayrı ve isteğe bağlıdır (Android 12+); verilmezse yaklaşık zamanlı alarm planlanır.
- Odak ve molalar için tek bir yerel alarm kullanılır; duraklatma, atlama, sıfırlama veya kapatma bekleyen alarmı iptal eder. Bildirimde görev adı, not veya özel içerik bulunmaz.
- Geri dönüşte süresi geçmiş aşama bir kez, gerçek bitiş tarihiyle kaydedilir; kullanıcı yokken otomatik olarak yeni aşama başlatılmaz. Ekran açıkken mevcut otomatik geçiş davranışı korunur.
- Android güç tasarrufu, Doze, bildirim kanalı ayarları ve üretici politikaları uyarıyı geciktirebilir veya engelleyebilir. Zorla durdurma sonrası bildirim garantisi yoktur. Bu nedenle fiziksel cihaz doğrulaması yayın öncesi gereklidir.
- Android paket sürümü: 1.8.0 / versionCode 9. Debug APK kimliği `com.bilvion.focus.preview` (BILVION Focus Preview); üretim AAB kimliği `com.bilvion.focus` olarak kalır. Dağıtım ortamlarında debug imzası değişebileceği için bu ayrım eski kurulumu korur. Veriler iki paket arasında otomatik taşınmaz; eski uygulamayı silmeden uygulamadaki yedek dışa/içe aktarma araçlarını kullan. Debug imzasını üretim için kullanma.

## Gereksinimler

- Node.js 24+, npm; bağımlılıkları `npm ci` ile kur.
- JDK 21 (Android Studio ile gelen veya kurulu tam JDK; yalnızca JRE yeterli değildir).
- Android Studio 2026.1.4 veya üstü, Android SDK Platform 37.0, Build Tools 36.0.0, Platform Tools.
- Oluşan uygulama: Android 8.0 / API 26 ve üstü. Compile/target SDK 37.
- Cihaz veya emülatör, ayrıca fiziksel Android üzerinde mikrofon ve dosya erişimi testleri.

## İlk kurulum — Windows PowerShell

Depo kökünden:

```powershell
npm ci
npm run build-device
npm test
npm run preflight
cd mobile
npm ci
npm test
npm run android:both
```

İlk `android:both` komutu Android platformu yoksa oluşturur ve hem APK hem AAB üretir. Android Studio'da projeyi açmak için:

```powershell
npm run android:open
```

Bağımsız hedefler: `npm run android:apk`, `npm run android:aab`. Android Studio SDK Manager içinde gereken paketleri kur ve SDK lisanslarını tamamla.

## Çıktılar

| Çıktı | Yol | Kullanım |
| --- | --- | --- |
| Debug APK | `android/app/build/outputs/apk/debug/app-debug.apk` | Telefona test kurulumu. Ayrı `.preview` kimliği ve debug imzasıyla. |
| Release AAB | `android/app/build/outputs/bundle/release/app-release.aab` | İmzalanmamış Google Play derleme doğrulaması. |

AAB yüklenmeden önce güvenli, geliştiriciye ait upload key ile imzalanmalıdır. Anahtar, parola, erişim belirteci, yerel SDK yolu veya Android Studio kullanıcı ayarlarını depoya koyma.

## Doğrulama

```powershell
npm test
npx playwright-core install chromium
npm run test:browser
```

Tarayıcı regresyonu, gerçek paketlenmiş HTML üzerinde sayacı, görev kayıtlarını, gezinmeyi, aramayı, dört ekran genişliğini, tema değişimini, kısayol tercihlerini, gerçek seans analizi ve bugünkü planı ve varlık doğrulamasını kontrol eder. Widget izin/veri temizleme, dokunsal geri bildirim köprüsü ve gerçek PDF dosyası ile okuma/zoom kontrolleri de sınanır. Native App, Local Notifications ve FocusTools eklentilerinin geri dönüşleri testte taklit edilir; izin, alarm iptali, arka plan ve soğuk açılış senaryoları doğrulanır; **bu test fiziksel Android cihaz çalıştırması değildir.** Fiziksel cihazda uçak modu, kilit ekranı ve gerçek alarm teslimi (izin reddi, Doze ve yeniden açılış dahil), mikrofon, dosya alma/verme, Android geri hareketi, erişilebilirlik ve uzun oturumlar ayrıca gözlenmelidir.

## Bulut sınırı

Bu önizleme yerel-önceliklidir. Cloudflare Access/Worker hesabı, bulut AI, oda/sosyal işlemler ve sunucu eşitlemesi için Android WebView origin, güvenli yetkilendirme ve veri ayrımı henüz bağlanmamıştır. Android derlemesi bu API isteklerini durdurur ve yerel kullanım mesajı verir; sunucu anahtarı içermez. Bu özellikler çalışıyor diye sunulmamalıdır. Cihaz üzeri AI modeli ayrıca model indirme, donanım ve kapasite doğrulaması gerektirir.

## Derleme mimarisi

- `mobile/prepare:web`: PWA kaynaklarını geçici klasöre kopyalar, eksikleri doğrular, Android'e özgü adaptasyonları uygular ve yalnızca testi geçen paketi değiştirir.
- `mobile/native/`: Android arayüzü, menü erişimi ve cihaz gezinme davranışı.
- `scripts/configure-android.mjs`: deterministik ikon, splash, izin, SDK hedefi ve güvenlik ayarı.
- `package-lock.json`: sabitlenmiş npm bağımlılıkları.
- `.github/workflows/android.yml`: web kontrolleri, native testler, tarayıcı regresyonu, APK/AAB ve imza/zip kontrolü. GitHub Actions hesap kotası veya ödeme durumu nedeniyle runner tahsis edilemiyorsa Windows üzerinden yukarıdaki komutlar kullanılabilir.

Yayın öncesi fiziksel cihaz ve imzalama adımları: [Yayın kontrol listesi](RELEASE_CHECKLIST.md).


## Tüm ekranların görüntü denetimi

Temiz ve ayrılmış bir test emülatörü kullan; kişisel çalışma verilerini içeren cihazda bu araçla ekran görüntüsü toplama. Android Studio Device Manager'da bir emülatör başlat, Preview APK'yı sürükleyip kur, uygulamayı aç. Node.js 24 ve Android SDK platform-tools gerekir.

Windows PowerShell, depo kökünden:
```powershell
$env:BILVION_ADB = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
$env:BILVION_EMULATOR = "emulator-5554" # yalnız bir emülatör varsa isteğe bağlı
node mobile/scripts/capture-emulator.mjs ./BILVION_emulator_ekranlari
Compress-Archive -Path ./BILVION_emulator_ekranlari/* -DestinationPath ./BILVION_emulator_ekranlari.zip
```

Araç gerçek emülatörün ekran tamponundan ADB screencap ile PNG alır; debug WebView üzerinden çalışma alanlarına sırayla gider. Her 58 ekran için iki tema, toplam 116 ana görünüm hedefler. Sistemde bağlı fiziksel telefon seçmez; veri silmez ve temayı/başlangıç sayfasını geri yüklemeye çalışır. Sistem bildirimleri ve widget gibi işletim sistemi yüzeyleri için ayrıca elle test gerekir.

Paketlenmiş web arayüzünü cihaz dışında tekrarlanabilir biçimde incelemek için:
```powershell
cd mobile
npm run prepare:web
npx playwright-core install chromium
$env:BILVION_AUDIT_FULL = "1"
node scripts/audit-web.mjs ./audit-web
```
Bu ikinci yöntem gerçek emülatör değildir: Chromium üzerinde Android köprüleri taklit edilir. 58 çalışma alanı, iki tema, 320/360/412 piksel genişlikleri, tam sayfa (koyu) ve belirli geçici yüzeyler ölçülür.
