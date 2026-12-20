# Lernyva Android 17.0.0 — yayın kapısı

Bu sürüm Android yerel-öncelikli yayın adayıdır. Debug APK: `com.bilvion.focus.preview`; release AAB: `com.bilvion.focus`. versionCode 29. İmzasız AAB doğrudan telefona kurulmaz.

## Lernyva 35.0 geliştirme eki — haftalık öğrenme raporu

- [ ] Son 7 gün sınırları, geçersiz/tarih dışı kayıtlar, tekrar eden soru kimlikleri, konu bazlı eşikler, kişisel doğruluk hedefi ve büyük/küçük harf normalizasyonu için otomatik testler.
- [ ] Android çalışma rotasında 7 günlük özetin dar/geniş ekran, Türkçe/İngilizce ve boş veri durumlarında görsel kontrolü.
- [ ] Raporun yalnızca mevcut yerel oturum ve deneme kayıtlarını okuduğunu doğrula; yedek/geri yükleme geriye uyumluluğunu koru.
- [ ] Fiziksel Android cihazda zaman dilimi/gün değişimi ve eski kullanıcı verisiyle kontrol.

## Lernyva 36.0 — Akıllı günlük tekrar rotası

- [ ] Zor işaretlenen konuların ilk sıraya alınması.
- [ ] En az 5 farklı soru ve hedef altı doğruluk gerektiren kanıta dayalı öncelik.
- [ ] Yetersiz örneklemde yanlış tekrar uyarısı üretilmemesi.
- [ ] Günlük süre bütçesi ve odak süresi sınırlarının korunması.
- [ ] Önümüzdeki 7 günün tekrar tarihlerinin doğru gösterilmesi.
- [ ] Eski kullanıcı hedeflerinin ve kayıtlarının geriye uyumluluğu.

## Lernyva 37.0 — Yanlış soru tekrarı

- [ ] Son yanıt doğruysa eski yanlış kaydın kuyruktan çıkması.
- [ ] Aynı soru kimliğinin bir kez listelenmesi.
- [ ] Yanlış yanıtların boş yanıtlardan önce sıralanması.
- [ ] Bozuk soru bankası kayıtlarının atlanması.
- [ ] Açık sınav/çalışma korumalarının korunması.
- [ ] Yeni depolama anahtarı veya veri göçü olmaması.

## Otomatik doğrulama

- [ ] Kök web testleri, preflight ve Android paket entegrasyonu
- [ ] Mobil birim testleri, FocusWidgetState JVM doğrulaması
- [ ] Chromium: 24 aktif çalışma ekranı, gezinme/tema, zamanlayıcı/kalıcı kayıt, 7/30 gün analizi, plan, widget opt-in ve kapatma, yerel PDF okuma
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

## AI hizmeti yayın kapısı

- [ ] Bulut modunu yayınlayacaksan merkezi geçit, gerçek cihaz ve gerçek sağlayıcı hesabı; kota, maliyet, kötüye kullanım ve ağa erişim testi. Bulut kapalı kalabilir.
- [ ] Uygunsuz çıktı denetimi, gerçekten iletilen uygulama içi bildirim ve düzenli güvenlik inceleme süreci; gizlilik/saklama sürelerini doğrula.
- [ ] Gerçek CPU model indirme, yerel üretim, düşük RAM ve uyumsuz telefon testleri.

## Üretim yayınlama

- Üretim applicationId `com.bilvion.focus` sabit tutulur; bu kimlik mevcut kullanıcı kurulumlarını ve uygulama verilerini korumak için değiştirilmez.

- [ ] Geliştiriciye ait, güvenli upload key ile release AAB imzala; debug anahtarını kullanma, anahtarı Git'e ekleme.
- [ ] Play Console'da güncel gereksinimleri ve paket/versionCode uyumunu kontrol et, dahili test kanalına yükle.
- [ ] [Mağaza hazırlığı](PLAY_LAUNCH.md): TR/EN mağaza metinleri ve gerçek sürüm ekran görüntüleri; ikon 512 × 512 RGBA, tanıtım grafiği 1024 × 500 RGB.
- [ ] Doğrulanmış geliştirici iletişimi, herkese açık HTTPS gizlilik politikası ve uygulama içinden erişim. Uygulama içeriği, izinler ve veri güvenliği beyanını gerçek işlevlerle ve gerçek cihaz ağ denetimiyle eşleştir; bulut AI yalnızca yapılandırılmış ve doğrulanmış merkezi hizmette; hesap eşitlemesi kapalıdır.
- [ ] Hesap için uygulanıyorsa kapalı testte en az 12 katılımcının kesintisiz 14 günlük katılımı; üretim erişimi başvurusu ve Play incelemesi.
- [ ] Dahili test geri bildirimleri ve cihaz testleri geçince çekme isteğini birleştirip üretim yayınını değerlendir.

Fiziksel cihaz doğrulaması yapılmadan ve üretim imzası uygulanmadan yayın tamamlanmış sayılmaz.

## 2.2 ek doğrulamalar
- [ ] Uçak modunda yerel özet, kaynak sorusu, kart kaydı ve takvime aktarma.
- [ ] Kütüphane metni seçme ve açık PDF sayfası; metinsiz PDF için açıklama.
- [ ] Çakışan planın atomik reddi; 5–180 dk bloklar.
- [ ] Uyumlu gerçek Android cihazda Qwen indirme, hazır olma, üretim ve önbellek.
- [ ] 190 ekran görüntüsü, dinamik alt bölümler ve aktif sınav/prova.

- [ ] Kaynağa sor akışında yetersiz kanıt, doğrulanabilir kaynak cümlesi, Qwen hatası/geçersiz yanıt.
- [ ] Prova sırası, kendini değerlendirme, yalnız seçilen yanlış kartların kaydedilmesi.
- [ ] Yerel sohbet: indirme izni, bağlam sınırı, takip sorusu, iptal/hata, geçmiş temizleme ve bildirim.

## 3.0 ek doğrulamalar
- [ ] Sıradaki adım: plan, görev, tekrar ve boş durum; açık/duraklatılmış sayaç korunur.
- [ ] Not kaydı, yeniden açma, aynı özetin tekrar kaydedilmemesi, depolama hatası.
- [ ] Yeni açık/koyu renk sisteminin gerçek cihaz erişilebilirlik kontrolü.

## 4.0 ek doğrulamalar
- [ ] 768 CSS px ve üzerinde sol gezinme, 600 px ve altında alt gezinme; gerçek tablet ve katlanabilir cihazlar.
- [ ] Bağlamsal geri eylemi ve cihaz geri hareketi; menü, Escape, TalkBack ve klavye odak düzeni.
- [ ] Android sistem yazı büyütme, kontrast, dokunma hedefleri, gerçek safe-area ve launcher/splash kırpma.
- [ ] 3.0 verileri ve önizleme imzası ile yükseltme; yerel LLM gerçek donanım doğrulaması.

## 5.0 ek doğrulamalar
- [x] GPU kapalı Chromium: resmi GGUF dosyasının SHA-256 doğrulaması, gerçek model üretimi, önbellekten tekrar yükleme.
- [ ] Android API 37 emülatör: WebView CPU/WASM, GGUF dosya seçici ve resmi indirme, üretim, yeniden başlatma ve uçak modu.
- [ ] Fiziksel düşük/orta/yüksek RAM telefon ve tabletlerde hız, bellek, ısınma, depolama ve kesinti testleri.
- [ ] Türkçe/İngilizce serbest yanıtların ve kaynak temelli yapılandırılmış çıktının kalite değerlendirmesi.

## 6.0
- [x] Gerçek 1.5B GPU kapalı Chromium üretimi ve önbellek tekrar yüklemesi.
- [ ] Türkçe bilgi doğruluğu (mevcut serbest sohbet testi başarısız).
- [ ] OPFS kota, geçici dosya, gerçek Android iki model, düşük RAM.
- [ ] Kütüphane sahnesi, ses yaşam döngüsü ve sınav rotası fiziksel Android testleri.

## 7.0 ek doğrulamalar
- [x] 35 otomatik birim testi, paketli Chromium smoke, 24 açık rota / 34 bloklu rota ve 133 görüntü; hata veya yatay taşma yok.
- [ ] Fiziksel Android ve emülatörde güncelleme, veri korunması, yalnız 24 güncel ekranın taranması.
- [ ] Gerçek soru bankası ve öğrenci hedefleriyle konu kanıtı, yanlış/boş tekrar ve mini prova; başarı garantisi iddia edilmez.

## 15.0 salon doğrulamaları
- [x] Soru bankası / kendi kitapçığı, kontrol ekranı, gerçek süreli sınav ve optik form, teslim, net değerlendirmesi, süre sonu ve devam akışı paketli Chromium işlev testleri.
- [ ] Android emülatöründe yeni salon kontrol ekranı, gerçek WebView, geri düğmesi, uygulama arka planı, süre dolumu, anons ve büyük PDF.
- [ ] Gerçek telefonda farklı ekran genişlikleri, donanım, erişilebilirlik, 1–180 dakikalık uzun oturum ve veri korunumu.

## 15.0.1
- [x] Gerçek 15.0 emülatör arşivi incelendi: 99/100 ekran görüntüsü, ADB 10060 bağlantı kesintisi.
- [x] Gerçek 15.0.1 emülatöründe 100/100 ekran görüntüsü, 0 hata, 0 taşma; koyu tema düğmesi ve ana ekran erişimi doğrulandı.
- [ ] Gerçek Android canlı sınav kitapçığı, optik form ve sonuç akışı.

## 16.0
- [x] Genel sohbet ve tarzlar, izinli bulut sohbeti, görsel yükleme ve moderasyon protokolü (mock).
- [x] CPU 0.5B GPU-suz gerçek üretim ve önbellek yüklemesi; Türkçe fotosentez doğruluğu başarısız, yayın kalite kapısı açık.
- [ ] Fiziksel Android dikte, Türkçe ve İngilizce TTS, ses hizmeti yok/izin reddi/arka plan; gerçek seslendirme.
- [ ] Gerçek bulut ve görsel sağlayıcı, içerik güvenliği, maliyet, ölçek, mahremiyet; yeni 17.0.0 emülatör taraması.
