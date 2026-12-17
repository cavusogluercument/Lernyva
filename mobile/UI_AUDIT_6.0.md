# BILVION Focus 6.0 — Library / sınav rotası

## Ürün yaklaşımı
Sade beş ana hedef ve eski çalışma kayıtları korunur. Ana sayaç, mevcut özgün kütüphane görselleriyle gündüz, klasik ve gece sahnelerine dönüştürüldü. Ekran üstü derin odakta aynı sahne ve ses yönetimi; mevcut sentezlenmiş yağmur, rüzgâr ve kahverengi gürültü mikseri kullanılır. Gerçek kütüphane kaydı veya müzik değildir. Ses açık kullanıcı hareketiyle başlar, arka plan/uygulamadan ayrılışta durdurulur. Sessiz/sade seçenek vardır.

## Sınav rotası
Sınav adı, tarih, günlük 20–360 dk bütçe ve 60 konuya kadar konu listesi. Yerel planlayıcı yeni konuları ve zamanı gelen tekrarları önceliklendirir; zor/orta/iyi öz değerlendirmesine göre 1/2/3–21 günlük tekrar tarihi. Bütçe aşımı veya az kalan gün uyarısı; açıksa odak oturumunu korur. Gerçek odak sayacına görev oluşturur. Plan ekranında bugünkü konular; kaynak tabanlı aktif hatırlama ile bağlantı. Öz değerlendirme sınav puanı veya sınavı kazanma olasılığı değildir. Hedef verileri cihazda ayrı yerel anahtarda tutulur; eski yedek formatına eklenmedi.

## Yerel AI
Qwen 2.5 0.5B Q4_0 (409 MiB) ve Qwen 2.5 1.5B Q4_K_M (1117320736 bayt, yaklaşık 1,04 GiB) seçilebilir. Resmi revizyonlar/hash'ler sabit, ayrı önbellek, dosya boyutu ve SHA-256 doğrulaması, açık onay, CPU/WASM. Model APK/AAB içinde değil. 1.5B revizyon 91cad51170dc346986eccefdc2dd33a9da36ead9, SHA256 6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e. Geniş model daha çok RAM, süre ve alan ister; dosya önbelleği yetersiz olduğunda doğrulanmış kullanıcı dosyası ile geçici yükleme yolu eklendi (gerçek Android doğrulanacak).

## Gerçek kalite ve performans bulguları
Resmi 1.5B dosyası indirildi, tam SHA-256 doğrulandı. İlk gerçek Chromium incognito yüklemesi OPFS yazma kotasıyla başarısız oldu. Kalıcı tarayıcı profiliyle GPU kapalı, SHA-256 doğrulaması, gerçek CPU üretimi (2+2=4), önbellekten yeniden yükleme, harici çıkarım çağrısı olmadan yeniden üretim başarılı. Gerçek Türkçe UI sorusu "Fotosentez nedir?" yanlış bir tanım üretti. Serbest sohbet deneysel, ders kaynağına dayalı soru/prova daha güvenilir tercihtir; kanıt yoksa cevap üretmemeyi destekler. Bu cihaz performans ölçümü değildir. 1.5B bir kısa matematik çıkarımında masaüstü testte yaklaşık 16,5–17,3 s (telefon hızı değildir).

## Yayın kapıları
Android Studio API37 x86-64 gerçek emülatör ve fiziksel ARM telefon üzerinde: iki model, OPFS kota, dosya seçimi, çevrimdışı, düşük RAM, işleme süresi, görsel/erişilebilirlik, kullanıcı görüşmeleri, gizlilik, üretim imza ve Play Console güncel politikaları. Google Play indirme, yorum, ödül veya sınav başarısı garantisi yok. Canlı bulut sağlayıcısı henüz yapılandırılmadı.
