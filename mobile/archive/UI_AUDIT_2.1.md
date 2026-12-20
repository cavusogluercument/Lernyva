# BILVION Focus 2.1.0 — cihazda çalışan öğrenme asistanı ve gezinme
17 Aralık 2026

## Girdi: gerçek Android 2.0.0 testi
Kullanıcının 2.0 emülatör arşivi CRC doğrulamasından geçti. Android API 37, 1080×2400 fiziksel / 411 CSS px ekran; 166/166 ekran, sıfır çekim hatası, sıfır belge düzeyi yatay taşma.
Geçerli 2.0 görünüm yükseklikleri (koyu tema, CSS px): Bugün 1786, Plan 1751, Denemeler 1794, Sözlü prova 1829, AI 982, model kurulumu 1849. Uzun ekranlarda işlem türü ile sonuç/geçmiş birbirinden ayrılmalı.

## 2.1 kararları
| Bölüm | Karar | Gerekçe |
|---|---|---|
| Menü | AI, Denemeler, Sözlü prova, Ayarlar | Görevler zaten Plan altında. Tekrar eden menü hedefleri yok. |
| Bugün | Sayaç, hızlı erişim, plan, AI kısayolu | İlk hareket odak başlatmak; ikincil araçlar açılır. |
| Plan | Hafta, Blok ekle, Denge; görev ve hedef bağlantıları | Takvimde kaydırma ve form karmaşasını azaltır. |
| Kaynaklar | Kütüphane, ekle, önizleme; PDF, not, kitapçık | Aynı içeriğe ayrı ayrı kataloglar açmaz. |
| Tekrar | Hafıza kartı, yanlışlar, deneme sonuçları | Boşsa anlamlı ilk eylem gösterir. |
| Denemeler | Deneme, Soru bankası, Geçmiş | Oluşturma ve kayıtlar farklı bölümlerde; aktif sınav ayrı. |
| Sözlü prova | Prova, Geçmiş; isteğe bağlı model ayarı | Sesli veya yazılı prova korunur; model ayarları ortak AI ekranında. |
| Ayarlar | Görünüm, bildirim, yedek, profil/dil, gizlilik | Yetkiler ve data kontrolü tek yerde. |
| Yerel AI | Varsayılan CPU analizi; opsiyonel yerel Qwen | WebGPU olmayan telefonlarda da kaynak analizi kullanılabilir. |

## AI tasarımı
- Yerel CPU: TF-IDF ağırlıklı kaynak cümlesi seçimi ve soru/kanıt benzerliği. Özetler kaynak cümleleridir; kartlarda kaynak cümlesinden boşluk doldurma; yetersiz eşleşmede cevap yerine açıklama. Harici çağrı yok. Genelleme yapan üretken dil modeli değildir.
- Akıllı çalışma planı: zayıf/eksik olarak belirtilen hedeflere daha yüksek ağırlık, toplam süreyi koruyarak çalışma/mola/hatırlama. Kullanıcı seçtiği tarih/saatle takvime aktarır. Mevcut planla çakışırsa işlemin tamamı iptal edilir.
- PDF açık sayfası, kütüphane TXT/çıkarılmış metin, doğrudan yapıştırma.
- İsteğe bağlı Qwen 2.5 0.5B/1.5B WebGPU yerel üretken mod; ilk indirme ve donanım uyumu gerekli. Gerçek Qwen üretimi bu ortamda sınanmadı.
- Bulut geçidi önizlemede kapalıdır; gerçek OpenAI anahtarı APK'ya gömülmez. Sağlayıcı, bütçe ve gizlilik kontrolleri canlı yayından önce tamamlanmalı.
- 58 eski rota veri uyumluluğu ve teknik QA için korunur; kullanıcı menüsünde gösterilmez.

## Gerçekleştirilen doğrulamalar
- 27 kök test, 43 kaynak preflight kontrolü, 20 mobil birim testi, saf JVM widget testi geçti.
- Chromium smoke testi: gerçek çevrimdışı yerel CPU işlemi, kütüphaneden kaynak okuma, kanıt eşleştirme ve yanıtsız kalma, kart kaydı, takvim kaydı, sade menü ve sekme geçişleri. Gerçek PDF görüntüleme ve yerel kayıt testleri de başarılı.
- İsteğe bağlı LLM arayüz testinde kontrollü yanıt kullanıldı; gerçek WebGPU model üretimi değildir. Bulut yolu açık onay ve sahte HTTP ile doğrulandı, canlı hizmet değildir.
- 412 px koyu tema 2.1 Chromium ölçümleri: Plan hafta 915, blok ekle 1130; Deneme 1043, Soru bankası 1013; Sözlü prova 1166; AI 915. Bu ölçümler Android 2.0 ile bire bir cihaz kıyaslaması değildir.
- Android Gradle offline APK ve AAB derlemeleri başarılı, 79 web varlığı paketle bayt düzeyinde eşleşiyor, CRC temiz. APK versionCode 12, önceki önizleme ile aynı debug imzası. AAB üretim imzası uygulanmadı.
- Yeni Android çekim hedefi 186 (84 görünüm/alt sekme + 1 menü + 8 ayrıntılı durum, iki tema). Çekim aracı model indirme veya AI işlemini otomatik çalıştırmaz.
- Google Play yayını, gerçek cihazda WebGPU, ses, izin, güç yönetimi, erişilebilirlik ve üretim imzası için son doğrulama açık. 14 önceden var olan iç çizim/tablo bölgesinin kaydırılması gerçek cihazda kontrol edilmelidir.
- Son paket ön yüz denetimi: 58 görünüm, 84 görünüm/alt bölüm, 336 düzen ölçümü, 273 PNG, 16 ayrıntılı durum çekimi, 2 menü çekimi, 0 JavaScript hatası ve 0 belge genişliği taşması.
- Son görsel kontrol: kapalı bulut seçeneği ile ilgili gereksiz sözlü prova onayı gizlendi, gelişmiş prova seçenekleri açılır duruma taşındı.
