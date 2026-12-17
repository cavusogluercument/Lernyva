# BILVION Focus 1.6.0 — Android arayüz ve işlev denetimi
**16 Aralık 2026**

## 1.5.0 gerçek cihaz/emülatör kanıtı

Kullanıcının gönderdiği BILVION_1.5_Emulator_20261216_203048.zip arşivinde 134 PNG (67 ana/alt bölüm × 2 tema) ve inventory.json doğrulandı. Arşiv CRC kontrolü sağlıklı, 134/134 benzersiz çekim, 0 çekim hatası; ADB ekran tamponu ve WebView CDP, sdk_gphone64_x86_64, Android API 37, 1080×2400 px, 420 dpi, 411×914 CSS px. Belgede yatay taşma yok. Açık/koyu native durum çubuğu simgeleri doğru kontrastta. 1.5.0 ekran görüntülerinde ana akademik akışlar hâlâ çok uzun; kaynak seçme, okuyucu, notlar ve üretim seçenekleri tek sayfaya yığılmıştı.

## Düzenleme

- Kütüphane: kaynaklar, yeni/çoklu ekleme ve önizleme; seçilen veya kaydedilen kaynak doğrudan önizlemeye geçer.
- Atlas: kaynak seçme, gerçek PDF okuma, not/arama. Kaynak açılması, yer imi ya da arama sonucu okumaya döner. Asıl okuyucu kontrolleri, odaklı mod, yer imi, mevcut not depolaması korunur.
- Kitapçık: kaynak, oluştur, sonuç, arşiv; sayfa aralığı ve ileri inceleme açılır; üretim/yeniden açma otomatik sonuç gösterir. Dört temel sonuç işlemi önde, ikincil aktarmalar açılır bölümde. Yerel olmayan AI seçeneği gizlenmiştir.
- Odak kütüphanesi: sayaç ilk görünümde; atmosfer, süre, masa/notlar ayrı. Mevcut Pomodoro, atmosfer ve PDF/not masası korunur.
- Voyager: hedef formu önce; toplu ekleme, müfredat, takvim ayrı.
- Web PWA kaynakları, veri şemaları, Android paket kimliği ve ilk kurulum dışındaki kullanıcı tercihleri silinmedi. Bölümler çalışma oturumu süresince seçili kalır; uygulama yeniden açıldığında başlangıç bölümüne döner.

## Karşılaştırılabilir ilk bölüm yükseklikleri

Aynı 412×915 CSS px Chromium Android kabuğu, koyu tema, boş çalışma alanı, belge yüksekliği (CSS px). Gerçek emülatör ile Chromium yükseklikleri karıştırılmamıştır. Kısalma, içeriğin silinmesi değil işlevlerin ayrı bölümler halinde sunulmasıdır; veri dolu ekran daha uzun olabilir.

| Ekran | 1.5.0 | 1.6.0 | Kısalma |
| --- | ---: | ---: | ---: |
| Ders kütüphanesi | 1801 | 915 | %49.2 |
| Atlas PDF | 2700 | 961 | %64.4 |
| PDF kitapçığı | 3166 | 1185 | %62.6 |
| Odak kütüphanesi | 3742 | 1231 | %67.1 |
| Hedef / müfredat | 2568 | 1246 | %51.5 |

## 1.6.0 test sonuçları

- 58 ana görünüm, 79 ana/alt bölüm × 2 tema = 158 Chromium ekran görüntüsü.
- 316 düzen ölçümü: 412 px iki tema, 360 ve 320 px koyu tema; 0 belge yatay taşması, 0 JS hata, 0 ölçülen 44 CSS px altındaki düğme/form hedefi (checkbox/range/radio hariç).
- Dört eski ekranda (evren, stüdyo, zihin haritası ve rapor) 14 ölçüm satırında sınırı aşan içerik tespit edilir: dekorasyon overflow:hidden ile kırpılır; zihin haritası ve tablo kendi kaydırma kapsayıcısındadır. Belge yatay taşması yoktur.
- Mobil testler 15/15, kök testleri 27/27, preflight 43/43 kaynak kontrolü. Java FocusWidgetState doğrulaması geçti. Kök preflight dört dış ortam kapısı açık.
- Gerçek paketli HTML üzerinde PDF dosyası kaydetme, görüntüleme, yakınlaştırma, odaklı mod, not, yer imi, sayfadan kitapçığa geçiş, yerel üretim, arşivleme/yeniden açma; odak masası, süre/atmosfer ve hedef/müfredat/takvim erişimi geçti. Native eklenti taşıması taklit edilmiştir.
- APK ve AAB Gradle derlemesi başarılı, ZIP CRC bütünlüğü sağlam, her iki pakette 77 paketlenmiş web varlığı birebir doğrulandı. APK com.bilvion.focus.preview, versionName 1.6.0 / versionCode 7, minSdk 26, targetSdk 37. Debug sertifikası 1.5.0 ile aynı. AAB üretim kimliğine sahip ve imzasızdır.

## Yayın öncesi açık doğrulamalar

1. 1.6.0 APK'yı Android Studio emülatöründe güncelle ve 158 gerçek ADB görüntüsünü yeniden gönder. Bu arşivdeki 158 PNG Chromium önizlemesidir; gerçek Android 1.6.0 çekimi değildir.
2. Fiziksel Android (özellikle bildirim, kilit ekranı, güç tasarrufu, mikrofon, dosya seçici, büyük/taranmış PDF, widget, TalkBack, yedek geri yükleme) ve iOS doğrulamaları.
3. Bulut AI, sosyal/hesap/senkronizasyon bu yerel önizlemede etkin değildir. Play Store sürümü için geliştirici upload imzası, mağaza iç test ve yayın kontrolleri gerekir.
