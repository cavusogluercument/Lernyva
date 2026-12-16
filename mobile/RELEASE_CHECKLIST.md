# BILVION Focus Android 1.7.0 — yayın kapısı

Bu sürüm Android yerel-öncelikli yayın adayıdır. Debug APK: `com.bilvion.focus.preview`; release AAB: `com.bilvion.focus`. versionCode 8. İmzasız AAB doğrudan telefona kurulmaz.

## Otomatik doğrulama

- [ ] Kök web testleri, preflight ve Android paket entegrasyonu
- [ ] Mobil birim testleri, FocusWidgetState JVM doğrulaması
- [ ] Chromium: 58 çalışma alanı, gezinme/tema, zamanlayıcı/kalıcı kayıt, 7/30 gün analizi, plan, widget opt-in ve kapatma, yerel PDF okuma
- [ ] APK/AAB derleme, arşiv bütünlüğü, debug APK imzası, kimlik/sürüm, paketlenmiş varlık hash eşleşmesi

## Fiziksel cihaz — yayın öncesinde bizzat doğrula

- [ ] Samsung A56 veya benzer gerçek telefon: temiz kurulum ve önceki önizlemeden güncelleme; görev ve PDF'lerin korunduğunu kontrol et.
- [ ] Android 8+ desteklenen alt sürüm ve güncel Android: ekran kenarları, yazı boyutu, açık/koyu tema, dokunma ve Android geri hareketi; açık/koyu durum çubuğu ve navigation bar simgeleri.
- [ ] Uçak modunda açılış ve yerel çalışmanın kesilmemesi; bulut işlemlerinin çevrimdışı sınırını doğru açıklaması.
- [ ] Sayaç: başlat/duraklat/atla/sıfırla, kilit ekranı ve arka plan; izin reddi ve onayı, tam zamanlı alarm izni açık/kapalı, güç tasarrufu; bildirim ve seans kaydı tekil.
- [ ] Kaynaklar: gerçek PDF içe aktarma, çok sayfalı okuma/zoom, yer imi, geri tuşu ile odaklı moddan çıkma. Büyük/taranmış/bozuk PDF ile zarif hata.
- [ ] Mikrofon: izin verilmiş/reddedilmiş, farklı ortamlar ve gerçek ses girişi.
- [ ] Widget: varsayılan kapalı; manuel ekleme ve desteklenen launcher'da sabitleme onayı; gerçek seansla güncelleme, gün değişimi, kapatma ile metriklerin kalkması.
- [ ] Dokunsal geri bildirim: uygulama tercihi ve sistem dokunsal ayarı açık/kapalı.
- [ ] Erişilebilirlik (TalkBack, büyük yazı, dokunma alanları), uzun oturum, yedek dışa/içe aktarımı. Preview ve üretim kimlikleri ayrı olduğundan veri geçişini açıkça test et.

## Üretim yayınlama

- [ ] Geliştiriciye ait, güvenli upload key ile release AAB imzala; debug anahtarını kullanma, anahtarı Git'e ekleme.
- [ ] Play Console'da güncel gereksinimleri ve paket/versionCode uyumunu kontrol et, dahili test kanalına yükle.
- [ ] Uygulama içeriği, izinler, gizlilik bildirimi ve veri güvenliği beyanını gerçek işlevlerle eşleştir; bulut AI ve eşitleme bu Android sürümünde bağlı değildir.
- [ ] Dahili test geri bildirimleri ve cihaz testleri geçince çekme isteğini birleştirip üretim yayınını değerlendir.

Fiziksel cihaz doğrulaması yapılmadan ve üretim imzası uygulanmadan yayın tamamlanmış sayılmaz.
