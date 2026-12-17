# BILVION Focus — ortak AI geçidi (17.0 geliştirme)
Kullanıcıdan OpenAI anahtarı alınmaz. API anahtarı yalnızca Cloudflare Worker secret olarak tutulur. Android APK içine yalnız geçidin herkese açık HTTPS origin'i girer. Mevcut özel PWA erişim kuralları değişmez.

## Önkoşullar
- Geliştiricinin Cloudflare hesabı, OpenAI API projesi, harcama takibi ve onayladığı bütçe. ChatGPT aboneliği API kotası değildir.
- Geçidin varsayılanı kapalıdır. Önizleme APK'sı canlı geçit olmadan derlenir. CPU/WASM tabanlı yerel model WebGPU gerektirmez; gerçek Android cihaz, yeterli bellek ve model ağırlığı indirme testi gerektirir.
- Doğrulanmış gizlilik politikası, destek e-postası, sağlayıcıların veri saklama koşulları ve moderasyon/rapor inceleme süreci. Genel erişim için bot koruması, yük testi ve maliyet izleme; üretimde kullanıcı başına adil kota için hesap/Play Integrity eklenmesi değerlendirilmeli. Origin tek başına kimlik doğrulama değildir.

## Cloudflare hazırlığı (repo kökünde PowerShell)
1. `npx wrangler login` (tarayıcıda hesabını onayla).
2. `npx wrangler d1 create bilvion-ai-quota` komutunun verdiği database_id'yi al.
3. `Copy-Item wrangler.mobile-ai.example.jsonc wrangler.mobile-ai.local.jsonc` ve **yalnız** yerel kopyada database_id'yi değiştir. Rate limit namespace hesabında benzersiz olmalı. DAILY_LIMIT ilk aşamada 100 toplam istek/gün; UTC günü, her IP için üç istek/dakika yaklaşık sınır. Bu değer bir para bütçesi değildir; hata/filtrelenen istek de kota tüketebilir. AI_ENABLED ve AI_VISION_ENABLED ilk aşamada false.
4. `npx wrangler d1 migrations apply AI_QUOTA --remote --config wrangler.mobile-ai.local.jsonc`
5. `npx wrangler deploy --config wrangler.mobile-ai.local.jsonc`
6. `npx wrangler secret put OPENAI_API_KEY --config wrangler.mobile-ai.local.jsonc` (gizli etkileşimli girişe geliştiricinin anahtarını yapıştır; sohbete, koda, git'e yazma).
7. Güvenlik ve veri beyanı tamamlandıktan sonra **yerel** kopyada AI_ENABLED true yap ve deploy et. Saniyelik/dakikalık hız sınırları, D1 global günlük rezervasyon ve OpenAI proje harcama takibini ayrı yönet. Public erişim kötüye kullanımı kotayı tüketebilir. Gerekirse AI_ENABLED false ile kapat.
8. Worker'ın verdiği HTTPS origin'i al. Android derlemesinde:
   ```powershell
   $env:BILVION_AI_GATEWAY = "https://GERCEK-WORKER-ADRESIN.workers.dev"
   cd mobile
   npm ci
   npm run android:both
   ```
   Sadece URL pakete yazılır. Gerçek Android'de kaynak onayı, plan/kart, ağ yok, kota, filtre, rapor ve eski kayıtların korunmasını dene. Bu yapı uç nokta ve model hazır olduğunda kullanıcı için anahtarsız çalışır.

## 16.0 sohbet ve görsel soru
- /chat genel sohbeti, seçili asistan tarzını ve en çok dört sınırlandırılmış önceki mesaj çiftini işler. Model cevabı metin ve en çok iki takip sorusudur.
- Fotoğraf cihazda JPEG olarak yeniden örneklenir, en çok 1600 px ve yaklaşık 318 KB. Uzak URL kabul edilmez. Yalnız kullanıcı onayından sonra iletilir. AI_VISION_ENABLED varsayılan false; gerçek sağlayıcı, görsel güvenliği, maliyet, gizlilik ve hata testleri geçmeden etkinleştirme.
- /chat aynı IP sınırlaması, global günlük kota, giriş/çıkış moderasyonu ve store:false kullanır. Genel ve görsel sohbet için canlı sağlayıcı testleri henüz yapılmadı. Hesap, bot koruması ve gerçek maliyet takibi olmadan herkese sınırsız servis sunulmaz.

## Sunucu sınırları
- /study: açık onay, maksimum 2800 karakter, yaklaşık 3/IP/dk, D1 atomik global günlük çağrı sınırı, sabit model ve 1300 çıktı token sınırı, giriş/çıkış moderasyonu, kaynak alıntısı doğrulaması. PWA API'si açılmaz.
- /report: açık onay, neden ve üretilmiş içerik en fazla 1500 karakter. IP kaydedilmez. Günde en fazla 50 rapor; ayrı hız sınırı. Geliştirici D1 ai_reports tablosunu düzenli incelemeli ve silme/saklama politikasını uygulamalı. Bu aşamada yönetim ekranı yok.
- Gerçek model çağrısı ve Cloudflare dağıtımı bu çevrede yapılmadı; unit testlerde HTTP yanıtları taklit edildi. Moderasyon tam güvenlik garantisi değildir.

Resmi teknik kaynaklar:
https://developers.openai.com/api/docs/guides/structured-outputs
https://developers.openai.com/api/docs/guides/moderation
https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
https://support.google.com/googleplay/android-developer/answer/14094294

## 17.0 development: lecture transcription
Keep AI_AUDIO_ENABLED=false until the speech-to-text provider, consent, privacy policy and spend limits are approved. Set DAILY_AUDIO_LIMIT to a conservative integer 1–100 and retain the existing rate limiter. Audio body is limited to 12 MiB, and the worker sends an allowed MIME type to the OpenAI transcription API. Audio is not stored by the application gateway; confirm provider retention conditions. Use the gateway URL only, never place an API key in the app. AI_CHAT_MODEL can be gpt-4.1-mini or gpt-6.2-sol (requires provider access); the latter is not enabled automatically.

## 17.0-dev.2: kota ve hizmet durumu
Gerçek hizmeti açmadan önce yerel config'e MONTHLY_LIMIT (1–100000) ve MONTHLY_AUDIO_LIMIT (1–3000) ekle. Örnek config metin için 100 günlük / 1500 aylık, ses için 40 günlük / 120 aylık toplam çağrı sınırı içerir; varsayılan olarak hizmet kapalıdır. Gün/ay UTC bazındadır; ses ve metin kotaları ayrı, her biri tek SQLite yazma ifadesi ile ayrılır. Uygulamadaki bulut durum düğmesi kullanıcı içeriği göndermeden etkin hizmetleri bildirir. Ses bölümleri, yalnızca geçit açıkça rate_limit döndürdüğünde bekleyip yeniden denenir; sağlayıcı hatası veya bağlantı kesilmesi otomatik tekrar yapılmaz. Kota yalnızca çağrı sayacıdır, gerçek fatura tutarını veya ses süresini garanti etmez. Herkese açık yayından önce sağlayıcı bütçesi, bot koruması/kimlik doğrulama, maliyet izleme, gizlilik ve gerçek cihaz doğrulaması zorunludur. Bu geliştirme dalı canlı sunucuya dağıtılmadı.

## 17.0-dev.3: ortak bulut sözlü hoca
AI_ORAL_ENABLED varsayılan false; yalnızca bütçe, gizlilik, hizmet ve güvenlik doğrulamasından sonra true yap. POST /oral, açık onayla kaynak soru/cevap/kanıt ve en çok üç soru-cevap dönüşü alır; istem/çıktı moderasyonu, mevcut metin kotası, kaynakta birebir alıntı doğrulaması uygulanır. Yanıt resmi bir sınav notu değil, eğitim amaçlı takip sorusu veya geri bildirimdir. Cihaz tarafında ortak geçit adresi tanımlı olduğunda bulut hoca durum kontrolü yapılabilir; yalnız açık bulut motoru seçimi ve oturum onayı ile gönderim gerçekleşir. Sesli cevabın buluta yazıya çevrilmesi için ayrıca AI_AUDIO_ENABLED gerekir. Yerel motor ve öz değerlendirme bulut kapalıyken çalışmaya devam eder. Canlı dağıtım veya sağlayıcı isteği bu geliştirme aşamasında gerçekleştirilmedi.
