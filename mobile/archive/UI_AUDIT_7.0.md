# BILVION Focus 7.0.0 — Sınav kanıtı ve rota denetimi

## Gönderilen gerçek Android 6.0 QA arşivi
- BILVION_6.0_Emulator_20261217_150849.zip: API 37, 1080×2400, 194 PNG; arşiv bütünlüğü doğrulandı. 58 bağımsız sayfa görüldü. Hata ve yatay taşma raporlanmadı.
- Ultra Pro, APEX, sosyal alanlar, üyelik ve cihaz laboratuvarı gibi ekranlar menüden gizlenmiş, ancak eskiden kullanılan QA aracı DOM'daki tüm .view öğelerini doğrudan açmıştı.
- GPU/WASM/OPFS yetenek işaretleri, gerçek model üretiminin kanıtı değildir.

## Gerçek rota düzeltmesi
- 5 ana sekme: Bugün, Plan, AI, Kaynaklar, Tekrar.
- 19 bağlamsal ekran: görev, konu, defter, not, zihin haritası, kitapçık hazırlama/çalışma, kart, yanlış, deneme, optik sınav, sesli prova, profil, ana ekran ayarı, bildirim, yedekler, taşınabilir veri ve istatistik (kitapçık üç ayrı iş akışı).
- 34 eski sayfa artık normal Android .view öğesi değildir ve aktif edilemez; doğrudan eski rota/hash/link de engellenir veya ilgili desteklenen ekrana yönlenir. Eski veriler ve PWA uyumluluk kodu korunur. Önceden başlanmış sözlü oturum için sınırlı oturum kurtarma yolu vardır.
- Ekran görüntüsü aracı ve web denetimi tek rota kataloğunu kullanır. Bir uyumsuzluk olursa hata verir.

## Sınava hazırlık
- Kullanıcı kendi hedef doğruluğunu belirler; varsayılan %80. En az beş benzersiz konu sorusuyla ölçülen doğruluk hedefle karşılaştırılır. Bir sorunun en son sonucu dikkate alınır; yanlış ve boş da paydada yer alır.
- Mini prova gerçek yerel soru bankasından oluşturulur: önce yanlış/boş, sonra görülmemiş, sonra doğru sorular. En az 3, varsayılan en çok 8 uygun soru. Yetersiz veri durumunda soru bankasına yönlendirme.
- Önceki çalışma rotası, aktif hatırlama, tekrar, odak kütüphanesi ve kaynak tabanlı AI korunur.
- Bu ölçümler sınav sonucu tahmini değildir; hiçbir uygulama sınavı kazanmayı veya Google Play ödülünü garanti edemez.

## 7.0 doğrulama
- Android birim testleri: 35/35.
- Paketli Chromium smoke testi: 24 görünüm, 34 emekli rota engeli, doğrudan gezinme, koyu/açık tema, alt/sol gezinme, PDF, gerçek mini prova ve benzersiz soru kanıtı dahil geçti. Test bankasıyla 4/5 (%80) sonucu; gerçek öğrenci başarısı değildir.
- Paketli Chromium görsel denetimi: 133 görüntü, iki tema, 320 ve 360 CSS px ölçümü; 0 hata, 0 yatay taşma.
- Android Gradle APK ve AAB derlemesi başarılı. AAB üretim imzası uygulanmadı. 7.0 henüz gerçek Android emülatöründe ve fiziksel telefonda doğrulanmadı; yeni PowerShell aracı bu denetimi tamamlar.
- 6.0 CPU/WASM model hattı korunmuştur: WebGPU gerekmez. Yerel dil modeli deneysel; özellikle Türkçe bilgi doğruluğu sınırlı. Kaynak temelli araçlar model indirmesiz çalışır. Yeni bir gerçek model üretim testi bu sürümde yapılmadı.
