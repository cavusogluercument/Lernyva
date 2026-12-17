# BILVION Focus 1.7.0 — Sade menü ve Android QA
**16 Aralık 2026**

## 1.6.0 gerçek emülatör görüntüleri
Gönderilen BILVION_1.6_Emulator_20261216_204135.zip arşivinde 158/158 benzersiz PNG, 159 ZIP girişi (PNG + inventory.json), CRC hatası yok. ADB ekran tamponu ve WebView CDP, Android API 37, sdk_gphone64_x86_64, 1080×2400, 420 dpi, 411×914 CSS px. 0 çekim hatası, 0 belge yatay taşması. Menü açık durumları önceki çekim aracında ayrı çekilmediğinden yeni menü karşılaştırması 1.6 APK'ya paketlenmiş web kaynakları ve 1.7 paketli ön yüzün aynı Chromium koşullarındaki gerçek ekran görüntüleridir. Kullanıcının gönderdiği yeni arşivde kütüphane, PDF ve odak ekranlarının düzeni doğrulandı.

## Menü kararı
Önceki menü kataloğu 58 sayfa bağlantısından oluşuyordu. Artık ilk menü yalnızca 6 hızlı işlem, 4 ana kategori, 1 gelişmiş araç kategorisi ve iki alt ayar düğmesi gösterir.
- Odak ve plan (4): görevler, hedef/müfredat, odak kütüphanesi, odak analizi.
- Ders ve kaynaklar (6): PDF okuyucu, kitapçık, PDF atölyesi, ders notları, kartlar, zihin haritaları.
- Sınav ve tekrar (5): deneme/soru bankası, sesli sözlü prova, sınav salonu, yanlış defteri, kart tekrarı.
- Ayarlar ve veriler (5): profil, ana ekran/Android, yedek, tam veri aktarımı, uygulama/cihaz.
- Gelişmiş (12): akıllı ders programı, akıllı deneme, konu analizi, Viva, etkileşimli ders, stüdyo, raporlar, performans, Ultra, APEX, cihaz/AI doğrulama, çalışma alanı yönetimi. Bir defada yalnız bir kategori açıktır.

19 sayfa normal kategori listesinde gösterilmez, ancak aranabilir (4 alt dok sayfası dahil): Bugün, plan, kütüphane, akıllı tekrar, kaynak kanıt araması, PDF soru atölyesi, kitapçık stüdyosu ve çalışma modu, sınav ve kütüphane geçmişleri, sınav sonrası tekrar, hızlı notlar, koç, öğrenme yolculuğu, günlük odak merkezi, akademik gelişim, odak evreni, bildirimler, sınav merkezi.
7 giriş menüden ve menü/genel sayfa aramasından çıkarıldı: çevrimiçi odalar, arkadaşlar/lig, çalışma grupları, üyelik planları, Nexus eşitleme, cihaz ve uygulama (tekrarlanan kurulum), hakkında. Nexus yerel geri dönüş kopyaları yedek ekranındaki bağlantıyla erişilebilir; sistem sağlığı ekranından cihaz bilgisine erişim korunur. Yerel kayıtlar ve 58 çalışma görünümü silinmedi. Önemli verilerin yedeklenmesi hâlâ önerilir. Web PWA aynı kaldı.

## Otomatik doğrulama
- 58 görünüm ve 79 alt bölüm/ana görünüm × 2 tema = 158 ekran.
- 8 menü görüntüsü: varsayılan, ders kategorisi açık, gelişmiş açık, PDF araması × 2 tema. Toplam 166 PNG.
- 316 görünüm düzen ölçümü, 16 ek menü ölçümü = 332. Ölçümler 412×915, 360×800, 320×700 CSS px; her ana görünüm 412 iki temada ve iki küçük genişlikte koyu temada. 0 JS hata, 0 belge yatay taşması, 0 menü yatay taşması ve 0 ölçülen 44 CSS px altındaki buton/form hedefi (checkbox/radio/range hariç). Menü varsayılanı 412×915 ve 360×800'de sığar; 320×700'de dikey scroll gerekir.
- Eski, değiştirilmeyen dekorasyon ve yatay kaydırılabilir rapor/zihin haritası kapsayıcıları 14 ölçüm satırında sınır dışı iç öğe bulundurur; belge yatay taşması yok.
- Android mobil 15/15, kök 27/27, kaynak preflight 43/43; gerçek paketli HTML Chromium smoke menü, arama, kayıt, PDF, not, kitapçık, sayacı ve cihaz köprülerinin taşıma taklitlerini kontrol eder.
- APK/AAB Gradle derlemesi, paket varlıklarının hash eşleşmesi ve APK imza doğrulaması. Preview paketi com.bilvion.focus.preview, versionCode 8, versionName 1.7.0. 1.6.0 ile aynı debug sertifikası. AAB imzasız.

## Açık kapılar
1. 1.7.0'ı kullanıcının Android Studio emülatöründe yerinde güncelleme ile kurup 166 gerçek ADB görüntüsünü yeniden almak. Buradaki 166 PNG Chromium önizlemesidir.
2. Fiziksel Android ve iOS, cihaz bildirimleri, dosya erişimi ve mikrofon, TalkBack, Google Play imzalama; bulut AI ve eşitleme bağlı değil.
