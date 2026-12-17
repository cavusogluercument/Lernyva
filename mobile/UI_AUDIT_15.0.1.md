# BILVION Focus 15.0.1 — gerçek Android bakım denetimi

## 15.0 emülatör arşivi (17 Aralık 2026)
- Arşiv CRC doğrulaması başarılı. API 37, 1080×2400, 420 dpi.
- Beklenen 100 görüntüden 99'u mevcut. Eksik tek görüntü: light/synapse.png (Tekrar merkezi).
- Hata: ADB daemon TCP 5037 bağlantı zaman aşımı (Windows 10060). Bu çıktı tek başına Tekrar ekranının uygulama hatası olduğunu göstermez. Koyu temadaki aynı ekran görüntüsü mevcut.
- 24 açık rota ve 34 emekli rota. Kaydedilen 99 görüntüde yatay taşma ölçülmedi.
- Her iki temada sınav salonu giriş ekranı ve sınav öncesi kontrol ekranı görüldü. Canlı kitapçık, optik form ve gerçek Android sonuç ekranı bu arşivde yok; önceki Chromium testiyle Android cihaz testini karıştırmamak gerekir.
- Koyu tema Denemeler sayfasında "Sınav salonuna gir" düğmesinin metni yüzey rengiyle neredeyse birleşmiş. Bugün ekranında salon bağlantısı ilk ekranda değil.

## 15.0.1 düzeltmeleri
- Bağlamsal birincil düğmede arka plan ve ön plan birlikte uygulanır. Her iki temada kontrast için otomatik tarayıcı testi.
- Bugün sayfasında sınav salonu bağlantısı Sıradaki adım başlığına taşındı; ek sekme açılmadı.
- ADB ekran görüntüsü hatasında aynı hedef üzerinde en çok üç okuma denemesi (650 ms ve 1600 ms bekleme), geçersiz PNG kontrolü, yeniden deneme kayıtları. Ekran görüntüsü dışında herhangi bir işlemi tekrarlamaz; daemon veya emülatör yeniden başlatılmaz, uygulama verileri silinmez.
- Her başarılı görüntü sonrasında envanter güncellenir. Kalıcı bağlantı kesintisi yine manuel onarım gerektirir.
- Yerel AI, sınav motoru, veri biçimleri ve 24 rota korunmuştur.
- Android 15.0.1 görsel emülatör denetimi tamamlandı; canlı sınav akışı ve fiziksel cihaz doğrulaması bekliyor. APK önizleme; AAB üretim imzası yok.

## 15.0.1 paket doğrulaması
- 39/39 birim testi, paketli Chromium smoke testi (sınav hazırlığı, soru bankası, optik form, devam, sonuç, süre dolması dahil) başarılı.
- Düğme kontrastı: koyu 8,68:1, açık 6,99:1. Genel arayüz taraması: 94 görüntü, 24 rota, 0 hata ve 0 taşma.
- APK/AAB Gradle derlemesi başarılı; önizleme APK imzası 15.0/7.0 ile aynı.
- Canlı salon için isteğe bağlı Capture-Live-Exam.ps1 aracı: kullanıcı kendisi örnek sınavı açıp görüntüleri seçer. Araç sınavı başlatmaz, cevap işaretlemez ve teslim etmez.

## Gerçek 15.0.1 emülatör arşivi (17 Aralık 2026)
- 100/100 PNG; ZIP CRC doğrulandı, 0 çekim hatası, 0 yeniden deneme, 0 yatay taşma.
- 24 aktif rota, 34 emekli rota; açık tema Tekrar ekranı dahil tüm hedefler mevcut.
- Koyu tema Denemeler düğmesi ve Bugün ekranındaki salon erişimi görsel olarak doğrulandı.
- Canlı kitapçık, optik form ve sonuç görüntüleri henüz bu arşivde yok. Canlı akış ve fiziksel telefonda AI, performans ve erişilebilirlik ayrı doğrulanmalıdır.
