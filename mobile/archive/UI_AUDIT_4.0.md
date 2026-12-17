# BILVION Focus 4.0.0 — Signature tasarım ve doğrulama

## Önceki gerçek Android girdisi

Kullanıcının BILVION_3.0_Emulator_20261217_022426.zip arşivinde 190 PNG doğrulandı; ZIP CRC hatası yok. Önceki sürümde Android API 37, 1080×2400 gerçek emülatör ekran görüntüleri denetlendi. Bu, **4.0 gerçek emülatör testi değildir**.

## Uygulanan değişiklikler

- Özgün B/fokus işareti; aynı renk paletli Android başlatıcı, splash ve uygulama markası. 22 işlevsel özgün çizgi ikon maskesi; işlevsel adlar ve seçili durum.
- Telefonlarda beş alt hedef, 768 CSS px üstünde sol ray; sol üst menü üç ek hedef (Denemeler, Sözlü prova, Ayarlar). Tek genel arama. Geçmiş 58 çalışma alanı korunur, ancak hepsi menüye doldurulmaz.
- Alt sayfalarda bağlamsal geri eylemi cihaz geri rotasını kullanır. Kapalı çekmece inert, açık çekmece modal ve klavye odak sınırına sahip. Temel eylemler 44 CSS px veya üstü.
- Kompakt ana ekran; tam ekran odak ve sayaç ayarı aynı kartta; 412×915'te sayaç ve sıradaki adım düğmesi alt rayın üzerinde. Yatay geniş ekranda sayaç ve plan iki sütun.
- Beş AI modu dengeli; önceki çevrimdışı kaynak analizi ve isteğe bağlı cihaz LLM'i korunur. Bulut önizleme kapalı, anahtar uygulamaya gömülmez.

## Otomatik doğrulama

- Mobil 25/25 test, kök 27/27 test, 43/43 preflight kaynak kontrolü (4 harici kapı bekliyor).
- Chromium: işlevsel smoke, yerel PDF işleme, kart/not/görev verisi, zamanlayıcı, yerel AI, gezinme, çekmece, bağlamsal geri; 320/360/412/600/768/1024 CSS px.
- 58 görünüm, 84 ana/alt görünüm durumu, iki tema, 277 telefon ekran görüntüsü, 336 düzen ölçümü; ölçülen taşma ve küçük etkileşim hedefi 0, JS hata 0.
- Ek 30 tablet/orta genişlik görüntüsü (5 ana hedef × 3 genişlik × 2 tema), 0 düzen/gezinme hatası.
- Bulut AI arayüzü kontrollü sahte HTTP taşımasıyla geçti; gerçek sunucu çağrısı veya üretim sağlayıcı testi değildir.
- Gradle assembleDebug + bundleRelease başarılı; önizleme APK com.bilvion.focus.preview, 4.0.0 / 15; üretim AAB com.bilvion.focus. İki pakette 79 web varlığı byte düzeyinde aynı, ZIP CRC hatası yok. Debug imzası 3.0 ile aynı; yükseltme yolu imza açısından uygun.
- Bu sonuçlar, APK/AAB oluşturulduğunu ve paket içeriği ile web arayüzünün sınandığını gösterir. Chromium görüntüleri emülatör/telefon görüntüsü olarak yayınlanmamalıdır.

## Yayına kalan açık kapılar

Gerçek 4.0 Android emülatör taraması (190 durum), veri korumalı yükseltme, TalkBack/yazı büyütme, gerçek Android kenar boşlukları, launcher ve splash, bildirim/sayaç/arka plan/mikrofon, fiziksel cihazda WebGPU model indirme ve üretim, sürüm imzası, Play Console incelemesi ve kullanıcı testleri. Ödül veya mağaza onayı taahhüt edilemez.
