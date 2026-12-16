# BILVION Focus 2.2.0 — Ürün ve arayüz denetimi

## Ürün kararları

- Temel iş akışı: Bugün → Plan → AI → Kaynaklar → Tekrar. Menü sol üstte; Denemeler, Sözlü prova, Ayarlar. Tek arama; gereksiz ana gezinme hedefleri kaldırıldı, mevcut çalışma kayıtları silinmedi.
- AI beş amaçla ayrıldı: Özet ve kart, Kaynağa sor, Prova, Plan, Sohbet. Klasik çevrimdışı kaynak analizi, üretken LLM olarak etiketlenmez.
- Kaynak eşleştirme ve kanıt kontrolü, yetersiz metin uyarısı, kullanıcı onaylı kart ekleme, prova değerlendirmesi, görevden plan ve takvime çakışmasız aktarım. Sohbet yalnız hazır Qwen cihaz motorunda; ilk model indirmesi onaylı, yükleme durumu açık.
- Yapılandırılmamış önizlemede bulut kapalı. Model uyumsuzluğu uygulamanın temel araçlarını engellemez. Çıktı raporu kopyalama mümkündür ancak canlı inceleme hizmeti hazır değildir.

## Otomatik tasarım denetimi

- Paketlenmiş arayüz Chromium'da, Android köprüleri taklit edilerek tarandı.
- 58 çalışma alanı, alt sekmeler dahil 84 görünüm; 2 tema; 336 ekran ölçümü (320, 360, 412 px).
- 277 PNG: 168 ana/alt bölüm görünümü, 2 menü, 84 tam sayfa, 20 etkileşim detayı ve 3 geçici yüzey.
- 0 gezinme/JavaScript denetim hatası ve 0 yatay taşma. Menüde 320/360 px genişliğinde 3/3 hedef görünür.
- 24 mobil birim testi: kaynak, plan, yerel Q/A, cloze prova, kanıt kontrolü ve sohbet doğrulaması dahil.
- Bulut UI, açık izin ve rapor iletimi yalnız taklit HTTP geçidinde doğrulandı.

## Gerçek Android

2.1 önceki kullanıcı emülatöründe güncelleme başarılı, görüntülerin 186'sı kaydedilmişti; sonlandırma hatası nedeniyle o arşiv alınmadı. 2.2 için yeni betik 190 görüntü üretmeyi hedefler: 84 görünüm, 1 menü ve 10 ayrıntı × iki tema. 2.2 gerçek Android emülatör/fiziksel cihaz doğrulaması bu arayüz denetimine dahil değildir.

## Yayın için açık kapılar

Fiziksel cihaz performansı, batarya, gerçek GPU/yerel Qwen indirme ve üretim, farklı Android sürümleri, TalkBack/büyük yazı, gerçek PDF/izin/bildirim/widget davranışları, uygunsuz üretim önleme ve işleyen rapor incelemesi, Play Console ön yayın raporu, imzalı AAB, mağaza gizlilik beyanı ve testçi geri bildirimi. Bu paket tasarım ve derleme adayıdır, Google Play onayı veya ödül garantisi değildir.
