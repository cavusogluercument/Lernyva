# BILVION Focus 15.0.0 — gerçekçi sınav salonu

## Gerçek Android 7.0 arşivinin denetimi
- BILVION_7.0_Emulator_20261217_152510.zip: CRC doğrulandı; 98/98 PNG, 0 hata, 0 yatay taşma. Rota kataloğu 24 açık / 34 emekli sayfa.
- Salon önceki sürümde mevcuttu: Denemeler > Optik sınav provası. Ekran görüntüsünde fotoğraflı giriş vardı; canlı sınav ekranı taranmamış ve salona ana sayfadan doğrudan ulaşılamıyordu.
- 15.0, kullanıcının istediği sürüm numarasıdır; aradaki 8–14 sürümleri yayınlanmadı. Mevcut 7.0 veri ve kod tabanına doğrudan yükseltmedir.

## Yeni deneyim
- Bugün hızlı erişiminde, Plan, genel arama ve Denemeler içinde görünür tek salon. Yeni ana sekme veya eski rota eklenmedi.
- Fotoğraflı salon, kendi basılı/PDF kitapçığı ve gerçek soru bankası. 10/15, 20/30, 40/60 ve 100/150 (soru/dakika) şablonları; kullanıcı 1–100 soru ve 1–180 dakika aralığında ayarlar. ÖSYM’nin gerçek sınav biçimi veya soruları sunulmaz.
- Başlatmadan önce bilgilendirme, isteğe bağlı 10 saniyelik hazırlık, anons ve hafif ortam sesi. Devam eden odak sayacını ancak kullanıcının onayıyla duraklatır.
- Canlı salon gerçek soru ve cevaplarıyla süreli kitapçık ve optik form. Telefonlarda iki ayrı okunabilir görünüm, tabletlerde yan yana. Soru işaretleme, geri dönüş, boş/işaretli filtreleri, saat ve salonu isteğe bağlı gizleme, ekranı açık tutma (cihaz desteği şart), teslim onayı.
- Kalan süre/boş soru temposu gerçek zamanlıdır. Süre duraklatılmaz; kaydedilen cevap ve son zaman korunur. Soru ekranı zamanının arka plan süresinden ayrılması. Zaman dolduğunda mevcut motor oturumu tamamlar.
- Aynı salon sayfasında kaydedilmiş geçmiş, net, doğru/yanlış/boş, doğruluk, süre ve cevap değişikliği. Basılı/PDF kitabında kullanıcı anahtar girmezse puan hesaplanmaz. Yanlışları tekrar etme bağlantısı. Eski soru bankası sonuçları ayrı Denemeler sayfasında korunur. Sonuçlar sınav başarısı garantisi değildir.
- CPU/WASM yerel AI hattı aynen korunur; yeni dil modeli eklenmedi, kalite ve gerçek cihaz uyumu ayrıca test edilmelidir.
- Otomatik emülatör taraması artık aktif sınav yoksa açıp iptal ettiği hazırlık ekranını da fotoğraflar; kullanıcının hesabında otomatik deneme başlatmaz veya veri silmez. Canlı salon görüntüleri bu teslimde paketli Chromium işlev testidir, gerçek Android değil.

## Doğrulama
- 38 otomatik birim testi. Paketli Chromium işlev testleri: mevcut 24 rota/34 engel, gerçek soru bankası, gerçek zamanlı sınav açma, optik işaretleme, teslim, devam, cevap anahtarına dayalı puan, otomatik süre sonu.
- Giriş ve sonuç fotoğrafları test verileridir, gerçek öğrenci başarı sonucu değildir. Gerçek Android 15.0 / fiziksel telefon doğrulanmadan ve üretim imzası uygulanmadan Play yayını tamamlanmış sayılamaz.
