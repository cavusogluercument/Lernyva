# Lernyva — Android

Capacitor 9.2.0 ile Android’e özgü 24 erişilebilir çalışma ekranı sunan yerel uygulama paketi. Android kaynakları her kurulumda sabitlenmiş Capacitor şablonundan üretilir; `web/` içindeki PWA kaynakları değiştirilmez.

## Android 17.0.0 önizlemesi

- Telefon ana ekranı: odak sayacı, günlük hedef, PDF çalışma, sözlü prova, deneme ve notlara hızlı erişim.
- Telefonlarda alt gezinme, 768 CSS px ve üzerinde sol gezinme: Bugün, Plan, AI, Kaynaklar, Tekrar. Menü sol üstte; tek genel arama.
- Koyu/açık tema, büyük dokunma alanları, güvenli ekran boşlukları.
- Android'e özgü uygulama ikonu, açılış teması, geri düğmesi akışı ve uygulama arka plan/ön plan yaşam döngüsü.
- Yerel APK, 91 çekirdek ve 2 geç yüklenen varlığı paketler. PWA service worker'a veya barındırılan sayfaya bağımlı değildir; sistem doğrulaması gerçek dosyaların SHA-256 değerlerini kontrol eder.
- Mikrofon için Android izin tanımları eklidir. Kullanıcı izni, fiziksel cihazdaki WebView ve ses kalitesi ayrıca sınanmalıdır.
- Android sistem otomatik yedeği kapalıdır; uygulamadaki açık yedek dışa/içe aktarma araçları kullanılabilir. Ağ üzerinden düz metin HTTP kapalıdır.


### 17.0.0 — Lernyva AI
- Yanlış/boş soru tekrar kuyruğu: soru bankasındaki mevcut soruları son yanıtlarına göre listeler; daha sonra doğru yanıtlanan soruları kuyruktan çıkarır. Yeni depolama alanı oluşturmaz.
- Akıllı günlük tekrar rotası: zor işaretlenen ve en az 5 farklı soruda hedefin altında kalan konulara öncelik verir; yeni konular ve zamanı gelen tekrarları günlük süre bütçesine göre sıralar. Önümüzdeki 7 günün planlı tekrarlarını gösterir. Mevcut yerel kayıtları kullanır; yeni veri alanı veya ağ aktarımı yoktur.
- Sınav rotasında son 7 gün raporu: gerçek odak dakikası, oturum, aktif gün ve son farklı soru yanıtları. Konu bazında tekrar uyarısı, yalnızca en az 5 farklı soru ve öğrencinin belirlediği doğruluk hedefinin altında kalma durumunda gösterilir; az veri varsa tahmin üretilmez; konu adlarının özgün yazımı korunur. Veriler mevcut yerel kayıtlardan okunur; yeni depolama veya ağ aktarımı yoktur. Ayrıntı: [Haftalık öğrenme raporu](../docs/LEARNING_REPORT_35.md).
- Genel sohbet, adım adım açıklama, rehberli öğrenme, sözlü prova, yazı/kod/çeviri tarzları; kaynak temelli araçlar ayrı kalır.
- Android konuşma tanıma hizmetiyle açıkça başlatılan dikte; otomatik gönderim yok. Android TTS, yanıtı oku/durdur; cihazın ses hizmeti ağ kullanabilir. Fiziksel test gereklidir.
- Yerel CPU modeli veya açık onaylı merkezi bulut sohbeti, sınırlandırılmış konuşma bağlamı; fotoğraf çözümü için ayrıca AI_VISION_ENABLED gerekir. Yerel kullanım küçük GGUF modelini kurmayı gerektirir; Türkçe doğruluk sınırlıdır.
- Yanıtı yerel not veya karta dönüştür, kopyala, yanlış yanıtı bildir; kullanıcı verileri kendiliğinden buluta aktarılmaz.
- [Rakip özellik haritası](COMPETITIVE_ROADMAP_16.md), [QA](UI_AUDIT_16.0.md).

### 15.0.1 — Android bakım
- Koyu tema sınav salonu düğmesi kontrastı, ilk ekran salon bağlantısı, ADB ekran görüntüsü tekrar denemeleri. [Gerçek Android denetimi](UI_AUDIT_15.0.1.md).

### 15.0.0 — Sınav salonu
- 24 ekran, beş ana sekme, üç menü satırı korunur. Sınav salonu ana sayfa hızlı erişimi, Plan, arama ve Denemeler üzerinden açılır.
- Fotoğraflı salon, 4 prova şablonu, özel 1–100 soru / 1–180 dakika, PDF/basılı veya gerçek soru bankası, kontrol ekranı, isteğe bağlı sesler ve anons.
- Gerçek süreli kitapçık/optik form, kaldığın sorudan devam, kalan süre / boş soru temposu, süre bitince teslim, net ve soru ekranı süre analizi. Önceki prova sonuçları aynı ekranda.
- Basılı kitapçık puanı yalnız kullanıcı cevap anahtarını girerse hesaplanır; resmî sınav veya gözetim sistemi değildir. [15.0 denetimi](UI_AUDIT_15.0.md).

### 7.0.0 — Sınav kanıtı / sade gezinme
- 5 ana sekme ve 19 bağlamsal ekran. 34 eski sayfa Android'de açılmaz; uyumluluk için eski PWA kodu ve veriler saklanır. QA yalnız güncel rotaları çeker.
- Hedef doğruluk oranı, konu bazlı gerçek soru kanıtı (son deneme / benzersiz soru), doğru-yanlış-boş ayrımı, yetersiz veri uyarısı ve gerçek sorularla mini prova.
- Ölçüm bir başarı tahmini veya sınav garantisi değildir. [7.0 denetimi](archive/UI_AUDIT_7.0.md).

### 6.0.0 — Library / sınav rotası
- Klasik kütüphane, gün ışığı ve gece sahneleri; isteğe bağlı sentezlenmiş ortam sesleri, aynı sahneli derin odak.
- Sınav tarihi, süre bütçesi ve konu listesiyle açıklanabilir çalışma rotası. Zor/orta/iyi değerlendirmesi sonraki tekrar tarihini belirler. Gerçek odak görevine bağlanır.
- CPU/WASM ile 0.5B ve resmi 1.5B Q4_K_M seçenekleri, ayrı model önbelleği ve dosya doğrulaması. Model boyutları 409 MiB / 1.04 GiB. 1.5B gerçek üretim ve önbellek testi geçti, Türkçe bilgi doğruluğu geçmedi; deneysel sohbet, kaynak tabanlı çalışma öne çıkarılır.
- [Gerçek denetim ve yayın kapıları](archive/UI_AUDIT_6.0.md).

### 5.0.0 — Iris / CPU AI

- Gece mavisi, krem ve amber odak renkleri; özgün B ikonu, yatay sayaç, yeni yüzer alt gezinme ve sade sol menü.
- Android WebGPU yerine paketlenmiş Wllama 2.3.7 / WebAssembly CPU motorunu kullanır. GPU bağdaştırıcısı, WebGPU testi veya API anahtarı gerekmez. Web/PWA motoru değişmedi.
- Sabitlenmiş resmi Qwen2.5-0.5B-Instruct Q4_0 GGUF modeli (428730208 bayt / 409 MiB) kullanıcının onayıyla bir kez indirilir veya dosyadan alınır. SHA-256 doğrulanır; OPFS önbelleğine kaydedilir. Model APK'ya dahil değildir.
- Gerçek yerel üretim testi sonrası model hazır kabul edilir. Küçük modelin bilgi doğruluğu, dil yeteneği ve hız sınırlıdır; düşük RAM ve WebView uyumsuzluğu cihaz testi gerektirir. Kaynak analizi indirmesiz kalır ve dil modeli gibi sunulmaz.
- CPU motoru için [denetim ve testler](archive/UI_AUDIT_5.0.md). Qwen modelini içeren gerçek, GPU kapalı Chromium testini tekrarlamak için Lernyva_CPU_TEST_MODEL ve Lernyva_CHROMIUM_PATH değişkenlerini ayarlayıp `node tests/cpu-browser.mjs` çalıştırın.

### 4.0.0 — Signature (önceki sürüm)
- Özgün B monogramı ve temaya uyan işlevsel ikonlar; Android başlatıcı, açılış ve çalışma alanında ortak kimlik.
- Beş ana hedef, tabletlerde sol gezinme, bağlamsal geri düğmesi ve erişilebilir gizli/aktif menü durumları.
- Ana ekranda kompakt hedef ve sayaç; tam ekran odak ve ayar ikonu sayaçta. Geniş ekranda günlük plan ve sayaç yan yana.
- AI mod seçimleri dengeli, tek bir etkin gezinme durumu; önceki yerel analiz, isteğe bağlı cihaz modeli ve kayıtlar korunur.
- [4.0 tasarım ve test denetimi](archive/UI_AUDIT_4.0.md).

### 3.0.0 — Study Studio
- Yeşil mürekkep/kâğıt renk sistemi, daha yalın başlık, iki temada yeni sayaç ve AI paneli, beş temel sekme.
- Bugün sayfasında açıklanabilir, yerel sıradaki adım: açık sayaç > plan bloğu > yüksek öncelikli görev > normal görev > zamanı gelen kart > ilk görev.
- Tek dokunuşla görev seçip normal odak seansını başlat; plan bloğu ve sayaç süresi ayrı gösterilir. Mevcut aktif/duraklatılmış seans değiştirilmez.
- Üç canlı sayaç: kalan plan blokları, açık görevler, tekrar zamanı gelen kartlar.
- AI sonucu kaynak kanıtıyla düzenlenebilir ders notuna kaydedilebilir; aynı sonuç ikinci kez eklenmez. Model ayarları yalnız üretken cihaz motoru seçildiğinde öne çıkar.
- [3.0 gerçek emülatör girdisi ve tasarım denetimi](archive/UI_AUDIT_3.0.md).

### 2.2.0 — AI merkezi
- Sabit alt gezinmenin merkezindeki AI: Özet ve kart, Kaynağa sor, Prova, Plan, Sohbet.
- Yerel CPU modunda özet, kanıta dayalı soru eşleştirme ve aktif hatırlama provası internet olmadan çalışır; dil modeli değildir.
- İsteğe bağlı WebGPU Qwen ile kaynak temelli üretken yanıt ve kısa sohbet. Önce kaynak eşleştirilir; kanıt yoksa kaynak sorusu yanıtlanmaz. İlk model indirmesi açık onay gerektirir. Üretken yanıtlar hata içerebilir.
- Prova: yanıtı aç, kendini değerlendir, kaçırdığın kartları seçerek tekrar listesine kaydet.
- Tamamlanmamış görevlerden çalışma planı oluştur; planı onayla, çakışmasız biçimde takvime aktar.
- Sohbet geçmişi oturum içi, sınırlı ve silinebilir. Yapılandırılmış geçit olursa bildirim açık kullanıcı eylemiyle gönderilir; çevrimdışı önizlemede rapor kopyalanabilir ama sunucuya ulaşmaz.
- Menü yalnız Denemeler, Sözlü prova ve Ayarlar; mevcut çalışma kayıtları korunur.
- [2.2 denetim ve doğrulama notları](archive/UI_AUDIT_2.2.md).

### 2.1.0 — çevrimdışı yerel AI ve tek amaçlı çalışma bölümleri
- Menü: Yerel AI asistanı, Denemeler, Sözlü prova, Ayarlar. Görevler Plan bölümünde erişilebilir.
- Plan: Hafta / Blok ekle / Denge; Denemeler: Deneme / Soru bankası / Geçmiş; Sözlü prova: Prova / Geçmiş. Aktif sınav ve prova kendi ekranlarında.
- Varsayılan yerel CPU metin analizi: TF-IDF, kaynak cümleleri, soru/kanıt eşleştirme, boşluk doldurma kartları ve öncelik ağırlıklı çalışma planı. Ek indirme, internet veya kişisel API anahtarı yok. Kaynak yetersizse cevap uydurmaz. Bu mod üretken LLM değildir.
- İsteğe bağlı gerçek Qwen 2.5 (0.5B/1.5B) WebGPU dil modeli: ilk model indirmesi ve cihaz uyumu gerekir; gerçek model çıktısı cihazda doğrulanmadan hazır görünmez.
- Kütüphane kayıtlarından metin bölümü seç, açık PDF sayfasını kullan veya metni yapıştır. Yerel analizde 12.000 karakter; isteğe bağlı üretken motorlarda 2.800 karakter.
- Önizlenen yerel çalışma planını kullanıcının seçtiği gün ve saatten takvime ekle. Mevcut planla çakışma varsa hiç kayıt oluşturulmaz. Kart kayıtları açık onayla eklenir.
- Bulut kapalı önizleme; hiçbir kullanıcı API anahtarı almaz. Yerel model indirmesi yalnız açık onayla.
- 2.1 cihaz testi hedefi: 186 ekran (84 ana/alt bölüm, 1 menü, 8 açılır/AI durum × 2 tema).
- [2.1 cihaz QA ve ürün denetimi](archive/UI_AUDIT_2.1.md).

### Kişiselleştirilebilir ana ekran ve analiz

- Hızlı erişim → **Düzenle**: 12 gerçek çalışma aracından dört kısayol seç, sırayı kendin belirle. Aynı aracı seçmek konumları değiştirir; seçim cihazda saklanır.
- **Odak analizi**: son 7 veya 30 takvim gününde tamamlanan odak süresi, önceki eşit dönemle fark, seans sayısı, aktif gün, gün serisi, günün hedefi, en çok çalışılan görev ve günlük süreler. Veri yoksa demo gösterilmez. Mükerrer kimlikli, geçersiz tarih/süreli veya gelecekteki kayıtlar hesaba katılmaz.
- **Bugünün planı**: mevcut takvimdeki tamamlanan bloklar ve süreleri, sıradaki tamamlanmamış blok ve bugüne doğrudan geçiş. Takvimde yapılan değişiklikler ana ekrana yansır.
- Yeni paneller açık/koyu temada, küçük ekranlarda ve İngilizce/Türkçe profillerde kullanılabilir. Hızlı erişim ve analiz aralığı Android'e özel yerel tercihlerdir.

### 1.9.0 — dört seçenekli menü ve bağlamsal çalışma akışı

- Gerçek 1.8.0 Android API 37 denetimi: 166/166 çekim, 0 çekim hatası.
- Menü artık dört doğrudan satır: Görevler, Denemeler, Sözlü prova, Ayarlar. Alt gezinmedeki Bugün, Plan, Kaynaklar, Tekrar yinelenmez. Açılır kategoriler, ikinci arama kutusu ve eski katalog kaldırıldı; 58 görünüm ve mevcut kayıtlar korunur.
- Kaynaklar içinde PDF okuyucu, kitapçık ve notlar; Plan'da görev ve hedef; Tekrar'da kartlar ve yanlışlar; Bugün'de detaylı geçmiş. Android geri tuşu bağlamsal ana sayfaya döner.
- Ayarlar görünüm/kısayollar, sayaç/bildirim, yedek ve aktarım satırları, açılır profil/dil ve gizlilik bölümlerini bir araya getirir.
- Tek arama 15 sade sayfa hedefi ve gerçek kullanıcı kayıtlarını arar. Eski kısayolların kimlikleri taşınır; eski hızlı notlar silinmez.
- Çekim aracı (79 ana/alt bölüm + 1 menü + 2 Ayarlar ayrıntısı) × iki tema = 164 hedef görüntü alır.
- Diğer Android özellikleri ve yerel veri kontrolleri korunur. [Ürün denetimi](archive/UI_AUDIT_1.9.md).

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
- Android paket sürümü: 2.1.0 / versionCode 12. Debug APK kimliği `com.bilvion.focus.preview` (Lernyva Preview); üretim AAB kimliği `com.bilvion.focus` olarak kalır. Dağıtım ortamlarında debug imzası değişebileceği için bu ayrım eski kurulumu korur. Veriler iki paket arasında otomatik taşınmaz; eski uygulamayı silmeden uygulamadaki yedek dışa/içe aktarma araçlarını kullan. Debug imzasını üretim için kullanma.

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

## 2.0 — AI çalışma asistanı ve sol menü
- AI asistanı Bugün, Plan ve Kaynaklar'da bağlamsal giriş sunar. Kaynak özeti, kaynak alıntılı kartlar, hedef/süreye göre çalışma planı.
- Android 5.0 cihaz içi model, CPU/WASM ve OPFS uyumu, açık indirme onayı ve gerçek yerel üretim testi ister. Başarısız veya desteklenmeyen cihazlarda klasik araçlar kalır.
- Ayrı, merkezi bulut geçidi, kullanıcı API anahtarı istemez. Yapılandırılmamış APK'da bulut devre dışıdır. PWA'nın özel hesap, sesli bulut, sosyal ve eşitleme uçları hâlâ kapalı. [Sunucu yayını ve maliyet/gizlilik kapıları](MOBILE_AI_DEPLOY.md).
- Her kaynak alıntısı doğrulanır; üretilen kartlar sadece kullanıcı onayıyla kaydedilir.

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
$env:Lernyva_ADB = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
$env:Lernyva_EMULATOR = "emulator-5554" # yalnız bir emülatör varsa isteğe bağlı
node mobile/scripts/capture-emulator.mjs ./Lernyva_emulator_ekranlari
Compress-Archive -Path ./Lernyva_emulator_ekranlari/* -DestinationPath ./Lernyva_emulator_ekranlari.zip
```

Araç gerçek emülatörün ekran tamponundan ADB screencap ile PNG alır; debug WebView üzerinden çalışma alanlarına sırayla gider. 58 ekranın alt bölümleri ve AI durumları dahil, iki temada 190 görüntü hedefler. Sistemde bağlı fiziksel telefon seçmez; veri silmez ve temayı/başlangıç sayfasını geri yüklemeye çalışır. Sistem bildirimleri ve widget gibi işletim sistemi yüzeyleri için ayrıca elle test gerekir.

Paketlenmiş web arayüzünü cihaz dışında tekrarlanabilir biçimde incelemek için:
```powershell
cd mobile
npm run prepare:web
npx playwright-core install chromium
$env:Lernyva_AUDIT_FULL = "1"
node scripts/audit-web.mjs ./audit-web
```
Bu ikinci yöntem gerçek emülatör değildir: Chromium üzerinde Android köprüleri taklit edilir. 58 çalışma alanı, iki tema, 320/360/412 piksel genişlikleri, tam sayfa (koyu) ve belirli geçici yüzeyler ölçülür.


### 38.0 — Spaced recall
Existing question-bank answers are scheduled locally at 1, 3, 7, 14 and 30 day intervals. Incorrect or blank answers reset the schedule to one day. Early correct answers do not advance the interval. No new storage schema.


### 39.0 — Tutor practice modes
The assistant offers case study, active recall and scored mock exam prompts in Turkish and English. Scores are formative model feedback, not validated exam grades. Existing device/cloud consent and provider requirements apply.


### 40.0 — Local source search
Search text-bearing library resources by title and extracted text in the AI source picker. Search stays on device; title matches rank first. Selected text respects the active engine character limit.
