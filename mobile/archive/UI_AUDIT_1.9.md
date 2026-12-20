# BILVION Focus 1.9.0 — sadeleştirilmiş Android deneyimi (17.12.2026)

## Girdi: gerçek 1.8.0 Android kaydı
- Kullanıcının ilettiği Android Studio API 37 arşivinde 166/166 ekran görüntüsü, sıfır çekim hatası; ZIP CRC başarılı.
- Koyu ve açık temada 411 CSS px genişlikte belge/menü yatay taşması yok. Açılmış iki kategori 1209 px yüksekliğe ulaşıyordu; normal menüde altı hızlı kutu, beş kategori, kategorilerde 25 görünür bağlantı ve ayrı arama bulunuyordu.

## 1.9.0 ürün kararı
- Dört doğrudan menü hedefi: Görevler, Denemeler, Sözlü prova, Ayarlar. Açılır kategori, ek çalışma araçları kataloğu, ikinci arama alanı ve yinelenen hızlı kutular kaldırıldı. Yirmi beş kategori hedefinden dörde geçiş, %84 azalmadır.
- Bugün, Plan, Kaynaklar, Tekrar ve Menü alt gezinmesi korunur. PDF okuyucu, kitapçık ve notlar Kaynaklar ekranından; hedef ve görevler Plan'dan; kartlar ve yanlışlar Tekrar'dan; geçmiş ve raporlar Bugün'den açılır. Gelişmiş PDF araçları okuyucuda, zihin haritası/hızlı not defteri notlarda yer alır.
- Ayarlar tek giriş: görünüm, kısayollar ve widget, sayaç ve bildirim, yedekleme, açılır profil/dil ve gizlilik/veri kontrolü. Gerçek Android bildirim ekranına üst bildirim simgesinden de ulaşılır.
- Tek genel arama, 15 anlaşılır sayfa adı ve gerçek kullanıcı verisini indeksler. Eski menü katalog kayıtları ve deneysel sayfalar sayfa aramasında gösterilmez; mevcut içerik/şema kaldırılmaz.
- Varsayılan hızlı erişim Görevler, PDF okuyucu, Denemeler, Notlar. Eski tercih kimlikleri (documentStudio→atlas, notes→notebook, insights→stats) güvenli biçimde eşlenir; çakışan kısayollar tamamlanır. Eski hızlı not defterinin verileri Notlar içinden ayrıca açılabilir.
- Bağlamsal alt sekme vurgusu ve Android geri: doğrudan Bugün'den girilen kısayol Bugün'e, diğer alt araçlar kendi ana çalışma ekranına döner.

## Doğrulama
- 27/27 kök test grubu, 43/43 kaynak ön kontrolü (4 harici kapı bekliyor), 15/15 mobil birim testi, widget JVM testi.
- Chromium işlev testi: dört menü hedefi, tek genel arama ve gerçek kayıtlar, kısayol tercih onarımı, bağlamsal geri dönüş, profil/dil, tema, PDF import/render/not/yer imi, kitapçık üretimi/arşivi, tekrar/kart ve görev/plan, timer yaşam döngüsü ve opt-in widget. WebView/Android köprüsü testte taklit edilmiştir.
- 58 korunmuş görünüm, 79 ana/alt bölüm; iki tema + 320/360px ölçümleri. 246 Chromium ekran görüntüsü, 316 görünüm ölçümü, 4 menü ölçümü ve 4 açılır Ayarlar ölçümü. Menünün dört satırı 320, 360 ve 412 px'de tek ekranda, yatay taşma veya 44 px altı ölçülen kontrol yok. 14 görünüm ölçümünde iç kaydırma/kırpma bölgelerinde (harita, sanal çalışma alanı, geniş rapor tablosu) ekran sınırını aşan öğeler kaydedildi; belge düzeyinde taşma yok. Bu bölgelerin gerçek dokunma/erişilebilirlik kontrolü cihazda sürdürülmelidir.
- APK ve AAB derleme başarılı, her pakette 77 web varlığı birebir SHA-256 eşleşti, ZIP CRC başarılı, APK 1.8 ile aynı debug sertifikası. Üretim AAB imzasız; versionCode 10 ve hedef API 37.
- 1.9 gerçek Android emülatörü henüz kullanıcı tarafından çalıştırılmadı. Yeni yakalama betiği varsayılan menü ve iki açılır Ayarlar durumunu da yakalar: (79 + 1 + 2) × 2 = 164 hedef görüntü. Eski 58 görünüm geriye dönük QA için korunmuş olup normal menüde değildir.

## Yayın sınırı
Kullanılabilirlik testleri gerçek cihazda, gerçek mikrofon/ses hizmeti, arka plan bildirimi, güç tasarrufu, TalkBack, büyük yazı ve veri aktarımıyla devam eder. Store üretim imzası, geliştirici/gizlilik iletişimi ve URL'si, Play Console değerlendirmesi tamamlanmalıdır. Kusursuzluk, mağaza ödülü ve kullanıcı puanı garanti edilmez.
