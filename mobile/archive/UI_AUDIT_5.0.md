# BILVION Focus 5.0.0 — Iris / gerçek CPU AI

## Gerçek Android 4.0 girdisi (17 Aralık 2026)
Emülatör arşivi CRC bütünlüğü sağlam. API 37; sdk_gphone64_x86_64; 1080×2400, 420 dpi. 190/190 ekran; 0 çekim hatası ve 0 yatay belge taşması. Arayüzde ekranlar arası benzer kart yoğunluğu, teknik model kurulum metni ve WebGPU bağımlılığı tespit edildi.

## Uygulanan değişiklik
Gece mavisi/krem/amber renk sistemi, yeni B monogramı, dengeli başlık ve yüzer gezinme; ana sayaç sağda başlatma ve solda saat; daha okunabilir plan, kaynak ve AI bölümleri. Telefon 5 ana hedef, geniş ekran sol gezinme. Önceki çalışma verileri ve uygulama kimliği korunur.
Android'de WebGPU yerine Wllama 2.3.7 CPU/WASM (tek iş parçacığı, GPU gerektirmez). Model Qwen2.5-0.5B-Instruct Q4_0 GGUF; 428730208 byte; sabit resmi revizyon 9217f5db79a29953eb74d5343926648285ec7e67; SHA256 7671c0c304e6ce5a7fc577bcb12aba01e2c155cc2efd29b2213c95b18edaf6ed. Kullanıcı açık onayı, indirme veya GGUF dosya seçimi; özel OPFS depolama, doğrulama, gerçek üretim testi; silme/önbellek yönetimi. Uygun olmayan cihazlar kaynak analizi ve klasik provayı bağımsız kullanabilir. APK modeli içermez.

## Testler
- 27/27 Node birim testi.
- 58 görünüm, işlevsel Chromium smoke; 6 genişlik, responsive gezinme, zamanlayıcı, yerel PDF, çalışma araçları, tema ve veri saklama geçti.
- 277 Chromium görüntüsü, 336 genişlik ölçümü; 0 çekim hatası, 0 yatay taşma.
- Gerçek model, GPU kapalı Chromium'da SHA doğrulandı; Qwen gerçek çıkarımıyla 2+2 sorusuna 4 yanıtı verdi; model önbellekten yeniden yüklenerek aynı testi geçti. Yalnız yerel HTTP test varlıkları kullanıldı; harici çıkarım çağrısı yoktu. Bu masaüstü WebView benzeri ortam testidir, Android cihaz performans ölçümü değildir.
- Bulut UI sözleşmesi mock HTTP ile test edildi; canlı bulut üretimi yapılandırılmadı.

## Açık yayın kapıları
Gerçek Android 5.0 emülatörü ve ARM fiziksel cihazda model yükleme, bellek, sıcaklık, dosya seçici, indirme, uçak modu, kesinti, erişilebilirlik ve dil kalitesi. Küçük model tüm yapılandırılmış yanıtları tamamlayamayabilir; doğrulanmayan çıktılar kabul edilmez. Hukuki/mağaza formları, üretim imzası ve gerçek mağaza görüntüleri henüz tamamlanmadı. APK önizleme sürümüdür.

## Ek kalite bulgusu
Gerçek kullanıcı arayüzünden Türkçe "Fotosentez nedir?" sorusu çalıştırıldı; model sohbet balonuna gerçek metin üretti, fakat bilimsel açıklama hatalıydı. Kısa doğal soru şablonu da bu sorunu gidermedi. Dolayısıyla altyapı ve yerel üretim testi PASS, Türkçe serbest sohbet bilgi kalitesi FAIL/deneysel. Kaynağa dayalı alıntı ve klasik çalışma araçları temel tavsiye olmaya devam eder. Bu bulgu gerçek telefon üzerinde ayrıca değerlendirilmeli; daha güçlü isteğe bağlı CPU modeli, bellek ve süre bütçesi doğrulandıktan sonra eklenebilir.
