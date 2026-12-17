# BILVION Focus 1.8.0 — ürün ve arayüz denetimi (16.12.2026)

## Girdi: gerçek 1.7.0 Android kaydı
- Android Studio API 37; kullanıcı tarafından iletilen arşivde 166/166 PNG, 1080×2400, 0 çekim hatası, 0 belge yatay taşması. Arşiv CRC doğrulandı.
- Ana ekran eski katalog, klasik analiz, oyunlaştırılmış kartlar ve aynı hedefi anlatan birden çok bölüm barındırıyordu. Menü kapalı halde düzgün olsa da deneysel modüllere fazla yer veriyordu.
- Profil, hesap ve topluluk bağlantısı ve XP/rozet ağırlığı nedeniyle yerel Android uygulamasının amacını yeterince açıklamıyordu.

## 1.8.0 düzeltmeleri
- 18 eski/deneysel/yinelenen sayfa normal Android menüsünden ve genel sayfa aramasından çıkarıldı. Mevcut kayıtlar ve 58 çalışma görünümü silinmedi. 4 temel kategori, toplam 19 temel + 6 ek çalışma aracı; menü aramasında kalan ikincil işlevler erişilebilir. Beşli alt gezinme korunur.
- Ana ekran: gerçek odak sayacı, kısayollar, görevler, plan, gerçek analiz ve açılır odak sesleri. Başlangıç kartı boş çalışma alanında gerçek formları açar ve kalıcı olarak kapatılabilir. Eski kayıtlar varsa görünmez.
- 7/30 günlük analiz veri yokken boş grafik üretmez; kayıt oluştuğunda gerçek grafik ve metrikler görünür. Tekrar merkezindeki boş panelde devre dışı filtre/istatistik yerine kart oluşturma ve soru bankası işlemleri sunulur; ilk gerçek kartla normal tekrar paneli açılır.
- Profil ve gizlilik: yerel veri, izinler/ses tanıma, dışa aktarma, yedek/silme; doğrudan yedek ve bildirim işlemine geçiş. Kullanıcı hesabı, online AI ve topluluk ekranları normal kullanıcıya vaat edilmez.
- 1.7 ve 1.8 paket Chromium (412 CSS px, aynı boş veri koşulu) ana ekran yüksekliği 2371 → 1591 px (yaklaşık %33 azalma). 1.7 fiziksel emülatör ölçümü ayrı ortam olduğundan bu oran yalnızca aynı tarayıcı denetimini kıyaslar.

## Test sonuçları
- 27/27 kök test grubu; 43/43 kaynak preflight (4 harici kapı bekliyor); 15/15 mobil birim testi; widget JVM testi.
- Chromium işlev testi: ilk açılış, kalıcı kapatma, gerçek görev formuna geçiş, mevcut kayıtlar, sayfa aramasında emekli modüller, yerel gizlilik ve yedek işlemi, sayacın yaşam döngüsü, gerçek PDF, not, kart/kitapçık, kısayollar, temalar, 7/30 günlük analiz ve widget simülasyonu geçti.
- 58 görünüm, 79 ana/alt bölüm × 2 tema + 8 menü çekimi = 166 ekran görüntüsü. Ek olarak 79 tam sayfa koyu + 3 geçici yüzey = 248 görüntü. 316 görünüm ölçümü, 8 menü çekimi ve 8 ek menü ölçümü. Belge/menü yatay taşması, 44 px altında ölçülen giriş/düğme alanı ve JS hatası 0. 14 eski ölçümde, kendi kaydırma/kırpma alanı içindeki zihin haritası, rapor tablosu, stüdyo zemini ve emekli evren grafiği genişlikleri kayda geçti; belge geneline taşma olmadı. Bu ölçüm tam TalkBack veya görsel erişilebilirlik onayı değildir.
- APK ve AAB Gradle üretimi başarılı; ZIP CRC doğrulandı; paket başına 77 web varlığı birebir eşleşti. APK debug sertifikası önceki sürümle aynı; AAB imzasız.
- Android 1.8.0 cihaz çekimleri henüz alınmadı. Fiziksel donanım, gerçek ses tanıma, kilit ekranı bildirimleri, Play ön yayın raporu ve yayıncı imzası tamamlanmadan üretim tamamlandı denmez.

## Ürün sınırı
Google Play liste içeriği ve gizlilik taslağı hazırlandı. Herhangi bir puan/sıralama/ödül garantisi verilmez. Yayın kararı gerçek kullanıcı görev başarıları, hatalar ve geribildirimlerle verilir.
