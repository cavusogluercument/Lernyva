# BILVION Focus 10.0 — Personal Learning Studio

Durum: ürün vizyonu ve geliştirme yol haritası; 10.0 henüz uygulanmadı. Bu belge bir özellik garantisi veya Play Store ödül tahmini değildir. Android öncelikli Capacitor mimarisi korunur; iOS ve çapraz cihaz özellikleri doğrulanmış aşamalarda eklenir.

## 3.0 gerçek Android başlangıç noktası

Kullanıcının 3.0 emülatör arşivi: 190/190 PNG, arşiv CRC başarılı, Android API 37, 1080×2400, 420 dpi, envanter hatası ve raporlanan yatay taşma yok. Ana ekran, AI, plan, kaynaklar, tekrar ve menü önizlemeleri incelendi. Günlük öneri ana ekranda görünüyor; kısa ekranlarda öneri eyleminin ilk ekran sonuna yakın olması, kritik eylemlerin güvenli görünürlük testi için bir sonraki tasarım hedefi. Bu görüntüler fiziksel donanım performansını, gerçek yerel LLM üretimini, izinleri veya erişilebilirliği kanıtlamaz.

## Vizyon: kaynaktan kalıcı öğrenmeye

BILVION tek bir öğrenme döngüsü yürütür: Kaynağı ekle → hedefi tanımla → planı onayla → odaklan → hatırla → ölç → sıradaki çalışmayı öner. Öğrenci, profesyonel ve kişisel öğrenen kişi aynı temel deneyimi kullanır. Kullanıcı hedefini seçer; AI değişiklikleri açık onay olmadan veri ya da takvime işlemez.

### 10.0 bilgi mimarisi

Alt gezinme en fazla beş ana alan:
- Bugün: tek sıradaki eylem, devam eden oturum, günlük hedef, tek dokunuşlu hızlı ekleme.
- Plan: gün/hafta, sınav tarihleri, uygun zaman, çakışmaları açıklayan yeniden planlama.
- AI: kaynaklı sohbet, öğrenme koçu, prova, özet/kart üretimi; kaynak ve plan içinden bağlamsal erişim.
- Kütüphane: ders/konu klasörleri, belge ve sayfa, not, işaretleme, arama.
- Tekrar: zamanı gelen kartlar, yanlışlar, kişisel tekrar ve deneme.

Sol menü: Ayarlar, veri/yedekleme ve gerektiğinde ek araçlar. Deneme ve sözlü prova Tekrar/AI içinde bağlamsal erişilebilir. Önemli işlevler gizlenmez; birbirinin tekrarı olan merkezler çoğalmaz. Eski veriler ancak kayıpsız, test edilmiş geçişle yeni yapıya taşınır.

## Geliştirme aşamaları

| Sürüm | Kapsam | Kabul ölçütleri |
|---|---|---|
| 4.0 Foundation | 3.0 gerçek emülatör geri bildirimi, tek günlük akış, yeni boş durumlar, erişilebilirlik, kayıt güvenliği, yerel AI uyumluluk ayarı | Ana iş akışı temiz kurulum ve 3.0 yükseltmesinde veri kaybı olmadan işler; 320px/büyük yazı/TalkBack; gerçek düşük ve orta sınıf Android testleri; ağ kapalıyken temel işlevler |
| 5.0 Personal AI | Donanıma göre isteğe bağlı cihaz modeli; GPU desteklenmiyorsa test edilmiş alternatif yerel motor araştırması; model indirme/alan/tahliye/iptal, kaynak tabanlı sohbet ve alıntı | Gerçek donanımda model kurulumu, üretim, iptal, bellek baskısı, çevrimdışı kalite ölçümü; yetersiz kanıtta cevap uydurulmaz; açıkça yerel/bulut etiketi; temel analiz her cihazda devam eder |
| 6.0 Knowledge Library | PDF/TXT içe alım, OCR uygun cihazda, sayfa/index araması, kaynaklı not/özet/kart, kitaplık koleksiyonları | Metin tabanlı ve taranmış test belgeleri; sayfa referansı doğruluğu; kısmi/bozuk belgeye güvenli hata; kaynak silindiğinde bağımlılıklar açıklanır; kullanıcı dışa aktarabilir |
| 7.0 Adaptive Planner | Hedef ve sınav tarihine göre uygun zaman, konu önceliği, tekrar ve ilerlemeye göre önerilen değişiklikler, yerel takvim | Çakışmasız plan; kaçırılan bloklar yeniden önerilir; onaysız takvim değişimi yok; aynı girdiyle izlenebilir açıklama; gerçek program üzerinde kullanılabilirlik testi |
| 8.0 Learning & Exam Lab | Aktif hatırlama, aralıklı tekrar, yanlış analizi, açıklamalı deneme, sesli/yazılı sözlü prova, konu ustalığı | Değerlendirme mantığı açıklanır; puanlar gerçek cevaplardan; kaynakla doğrulanabilir sorular; prova süresi/yeniden başlatma/veri kaybı testi; ses için açık izin, alternatif metin |
| 9.0 Multiplatform & Reliability | Android optimizasyonu, iOS temel akışları, isteğe bağlı güvenli senkronizasyon, yedek/iade, widget ve erişilebilirlik | Çevrimdışı kullanılabilir; hesap zorunlu değil; çakışan senkron işlemleri çözülür; silme ve taşınabilirlik; cihazlar arası gerçek test; senkron sunucusu ve kripto güvenlik değerlendirmesi |
| 10.0 Signature Experience | Tutarlı özgün tasarım, kişiselleştirilmiş öğrenme koçu, tüm döngünün otomatik önerileri, yayın kalitesi ve gerçek kullanıcılardan iterasyon | Başlatma/odak/PDF/AI/tekrar uçtan uca gerçek cihaz testleri, üretim imzası, kullanıcı araştırması, gerçek mağaza politikası ve gizlilik denetimi, ölçülebilir performans ve memnuniyet hedefleri |

## AI mimarisi

Üç katman: cihaz içindeki deterministik kaynak analizi ve planlama (her cihaz için temel); kullanıcı onaylı indirilebilir üretken yerel model (donanım/alan/uyumluluğa göre, gerçek test gerektirir); isteğe bağlı bulut geçidi (yalnız gerçek kurulum, maliyet, güvenlik, gizlilik ve raporlama doğrulandıktan sonra). API anahtarı APK içinde bulunmaz. Öğrenme kayıtları, PDF, sohbet ve sağlık/özel veri varsayılan olarak otomatik buluta gönderilmez. Kaynaklı yanıtlar ilgili sayfa/cümleye bağlanır, belirsizlik açıklanır; AI tarafından oluşturulan kartlar, sınav soruları veya planlar kullanıcı onayıyla kaydedilir. Yerel modelin her telefonda çalışması garanti edilmez. Model lisansı, dağıtımı ve donanım uyumu doğrulanmadan üretim vaadi yapılmaz.

## Tasarım ve ürün güvenliği

Özgün BILVION renk sistemi, erişilebilir tipografi, anlaşılır ikonlar, dokunma hedefleri, karanlık/açık/sistem tema; küçük ekran, yatay kullanım ve tablet. Her ekran tek ana eyleme odaklanır. Gereksiz rozet, yapay ilerleme, reklam, zorunlu üyelik, yorum karşılığında ödül ve bağımlılık odaklı tasarım kullanılmaz. Kritik kayıtlar yerel depolama ve sürümlenmiş yedek; modele, buluta veya bildirimlere geçiş açık onayla. Sürekli AI güvenlik denetimi ve çalışan uygulama içi bildirim/inceleme süreci yayın kapısıdır.

## Yayın kalite hedefleri (ölçülüp doğrulanacak hedefler, mevcut sonuçlar değil)

- Yeni kullanıcı hesabı açmadan ilk odak seansına ve ilk kaynağa erişebilir.
- En önemli akışlar tek/iki dokunuş; ana gezinme beşi geçmez; 320px ve büyük yazıda erişilebilir.
- Düşük ve orta sınıf gerçek telefonlarda açılış, pil, bellek, ANR/çökme, arka plan sayacı ve offline model performansı ölçülür; üretim hedefleri cihaz verisine göre belirlenir.
- Görev, not, kart ve belge için güncelleme/geri yükleme/veri kaybı regresyonu; ağ kapalı, izin reddedilmiş ve disk dolu durumlarında anlaşılır geri dönüş.
- Her sürümde kaynak testleri, APK/AAB, gerçek Android ekran ve etkileşim taraması, erişilebilirlik, kullanım testi; iOS için ayrı gerçek cihaz doğrulaması.
- 10.0 adına erken mağaza yayını yapılmaz. Önce üretim imzası, güncel Play gereksinimleri, gizlilik, veri güvenliği, test kullanıcıları ve mağaza incelemesi. Ödül ve kullanıcı puanı vaat edilmez.

## Bir sonraki geliştirme (4.0)

Önce 3.0 gerçek ekran bulgularına dayanarak ana ekranın kritik CTA güvenli görünürlüğünü, plan/kütüphane/tekrar içinde gereksiz ikincil seçimleri, genel erişilebilirliği ve gerçek donanımdaki yerel AI kurulum sürecini iyileştir. Özellik eklemek için kalite eşiği düşürülmez. 4.0 kabul kapısı kapanmadan 5.0 özellikleri üretim sürümü olarak etiketlenmez.

