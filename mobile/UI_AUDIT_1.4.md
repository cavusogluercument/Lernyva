# BILVION Focus — Android 1.4.0 arayüz denetimi

**16 Aralık 2026 · sürüm 1.4.0 (versionCode 5)**

## Kanıt kapsamı

58 ana uygulama görünümü 412×915 CSS pikselde iki temada tarandı. Önceki 1.3 ve güncellenmiş 1.4 paketlerinin Chromium'da çalışan gerçek HTML/CSS/JS ön yüzleri kullanıldı. Android köprüsünün yerel çağrıları test doubles (stub) ile karşılandı. Kişisel hesap/kullanıcı verisi veya gerçek bulut hizmeti kullanılmadı. 360 ve 320 pikselde ek koyu tema ölçümleri yapıldı. 1.4 için 58 tam sayfa koyu tema görseli, üç üst katman ve sekiz işlev testi görseli ayrıca hazırlandı.

**Bu bir Android Studio emülatör denetimi değildir.** ADB'ye bağlı emülatör/cihaz bulunmadı; gerçek WebView, sistem klavyesi, izin ekranları, sistem çubukları, bildirimler, widget ve donanım koşulları burada doğrulanamadı. Ekran görüntüleri uygulamanın paketindeki ön yüzü gösterir. Tarayıcı ölçümleri native erişilebilirlik sertifikası değildir.

| Ölçüm | 1.3 | 1.4 |
|---|---:|---:|
| Ana ekran yüksekliği (412 px, CSS px) | 3891 | 2423 |
| Ana ekran yüksekliği (360 px, CSS px) | 3983 | 2463 |
| Ana ekran yüksekliği (320 px, CSS px) | 4054 | 2472 |
| 44 CSS px altı ölçülen görünür form/düğme hedefi (her genişlik/tema taramasında) | 16 | 0 |
| Belge genişliği taşması (232 ölçüm/sürüm) | 0 | 0 |
| Yakalanan sayfa JavaScript hatası | 0 | 0 |

Ana ekran yüksekliği 412 px genişlikte %37,7 azaldı. Küçük hedef ölçümü checkbox/radio/range hariç görünür button/input/select/textarea/summary öğelerinin yüksekliğini ölçer; tüm interaktif alanların genişlik ve erişilebilirliğini garanti etmez.

## Bulgular ve gerçekleştirilen değişiklikler

| Alan | Sorun | 1.4 düzenlemesi |
|---|---|---|
| Ana ekran ve sayaç | Birçok panel, kullanılmayan sayaç şeridi; temel işler geç görünüyordu. | Kompakt odak kartı, ilk ekranda dört kısayol, planın görevlerden önce yerleşimi; ikincil ses/istatistik/uzman modülleri açılır bölümlerde. Aktif veya duraklatılmış seans yoksa mini sayaç saklanır. |
| Menü | 58 fonksiyon içinde aranan aracı bulmak zor. | Altı çalışma masası kısayolu, mevcut gezinme ve filtreleme ile birlikte; grup tercihleri korunur. |
| Görev, plan, kaynaklar, kartlar, sınav | Yeni içerik eklemek için ek kaydırma gerekiyor. | Asıl form ve işlem akışlarına sekiz doğrudan kısayol. |
| Sosyal, odalar ve gruplar | Çevrimiçi servisler bağlı olmadığı halde işlem düğmeleri görünüyordu. | Açık bağlantı durumu, yerel stüdyo/kütüphane/plan alternatifleri ve kullanılamayan kontrollerin saklanması. |
| Yedekleme ve Nexus | Hesap eşitleme kontrolleri yerel veri yönetimine karışıyordu. | Yerel dosya yedeği, geri yükleme ve çalışma alanı aktarımı öne alındı. |
| Kurulum, bildirim, sağlık | Tarayıcı/PWA ifadeleri Android paketine uyumsuzdu. | Cihaz ve uygulama ekranı, native bildirim ayarına geçiş, paket güncellemesi açıklaması. |
| Görsel sistem | Başlık yoğunluğu, küçük dokunma hedefleri, dosya seçici uyumsuzlukları. | Mobil başlık/boşluk tutarlılığı, düzenlenmiş dosya alanı, ölçülen küçük hedefler büyütüldü. |

## Test ve paket sonucu

- Android Gradle debug APK ve release AAB derlemesi: başarılı. Debug APK imzası doğrulandı; AAB üretim imzasızdır.
- Kök birim/backend test paketi: 27 geçti; kaynak preflight: 43/43, 4 dış doğrulama kapısı açık.
- Mobil birim testleri: 15/15.
- Chromium işlev testi: 58 görünüm, odak sayacı, kalıcı görev, kısayol/menü, tema, dört genişlik, simüle native izin/yaşam döngüsü, 7/30 gün analitiği, PDF görüntüleme ve okuyucu kontrolleri geçti.
- 58 görünümün bütün işlevleri uçtan uca test edilmiş değildir. Bulut/AI servisleri bu test kapsamı dışındadır.

## Kalan işler / kabul ölçütleri

1. **P0 — Gerçek Android cihaz matrisi:** 320/360/412 dp benzeri telefonlar, tablet, farklı Android API düzeyleri; geri tuşu, döndürme, klavye açılınca form görünürlüğü, font büyütme, TalkBack. Gerçek Android Studio ADB çekimi ile karşılaştır.
2. **P0 — Yerel özellikler:** ekran kilidi/arka plan ve yeniden başlatmada odak sayacı, alarm/izin/bildirim aksiyonları, widget, PDF dosya seçimi/çok sayfa/ağsız kullanım, mikrofon ve ses. Görsel ekran taraması bunları kanıtlamaz.
3. **P1 — Uzman çalışma alanları:** deviceLab (5507 px), Ultra (4812 px), APEX (4290 px), immersiveLibrary (3742 px), booklet (3166 px) hâlen uzun; görev tabanlı alt ekranlar ve kademeli içerik açma. APEX evidence, Atlas, Voyager, Momentum, Viva ve Journey için ayrıca form/sonuç akışı tasarımı.
4. **P1 — Entegrasyonların şeffaflığı:** çalışma koçu/sözlü prova AI durumları, yönetim ekranındaki uzak oda işlemleri, sistem sağlığına kalan web/hesap terimleri. Gerçek servis etkinleşince durumlar ve hatalar koşullu gösterilmeli.
5. **P1 — İlk kullanım ve boş durumlar:** isteğe bağlı kısa rehber, örnek değil gerçek yerel işlem önerisi, ilerleme geri bildirimi, veri koruması ve erişilebilir kontrast denetimi.
6. **P2 — Ölçek ve yayına hazırlık:** tablet uyarlaması, performans/profil ölçümü, gerçek cihazlarda çok sayfalı PDF bellek sınırı, üretim anahtarıyla imzalama, mağaza ve iOS doğrulaması.

## Kendi Android Studio emülatöründe gerçek çekim

Ayrı test emülatörü başlat, 1.4.0 debug APK'yi kur ve aç. Node.js 24+ ve ADB ile `mobile/scripts/Capture-BILVION.ps1` dosyasını çalıştır. Araç debug WebView gezinmesini kullanır; görüntüler `adb exec-out screencap -p` ile gerçek ekran tamponundan alınır. İki temada 58 ana görünüm hedeflenir; cihaz bilgisi ve çekim sonucu raporlanır. Windows kiti ayrıca teslim edilir. Bu araç bağlı cihaz olmadan sadece söz dizimi ve eksik cihaz hata davranışı bakımından kontrol edilmiştir. Bildirim paneli, sistem izinleri, widget ve üst katmanları ayrıca elle çek.
