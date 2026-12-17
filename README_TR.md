# BILVION Focus — Bilvion Technology | Türkçe rehber

> **17.0.0-dev.5 — geliştirme dalı:** PDF kalem katmanı ve PDF çıktısı, basınca duyarlı el yazısı defteri, ders kayıtları ve çalışma modları, Bilvi, canlı sınav koçu, deneysel Qwen3 ve tablet düzeni. Bu geliştirme henüz test edilmedi; 16.0.0 geçerli önizleme olarak kalıyor. [Geliştirme notları ve son test planı](mobile/WORKSPACE_17_DEVELOPMENT.md).
> Dev.3: Cihaz içi kaynak araması, kaynağa dayalı sözlü prova, akıllı günlük tekrar ve özelleştirilebilir Bilvi. Bulut sözlü prova sunucusu kaynak kodda mevcut, ancak kapalı ve dağıtılmadı.
> Dev.4: Cihaz içi fotoğraf/PDF OCR, düzenlenebilir el yazısı tanıma, beş ana hedefli Çalışma alanı ve gerçek kayıtlardan öğrenme özeti. Android derleme ve çalışma zamanı doğrulaması bekliyor.
> Dev.5: Kaynağa dayalı akıllı çalışma seansı; cevabı gizli hatırlama, pekiştirme turu, kavram haritası, kendi anlatımından defter notu, devam edilebilir seans ve SHA-256 eşleştirmeli OCR yedekleme. Test senaryoları yazıldı; henüz çalıştırılmadı, bulut dağıtılmadı.



[Ürün yol haritası](docs/PRODUCT_ROADMAP.md) · [English overview](README.md) · [Android 16.0.0 kurulum rehberi](mobile/README.md) · Bu belge ayrı web/PWA uygulamasının Cloudflare kurulum rehberidir.

## Android 16.0.0
Mobil sürüm hesabı veya kişisel API anahtarı olmadan yerel çalışma araçlarını sunar. Android kaynakları, CPU/WASM yerel AI, sınav salonu, derleme ve QA araçları `mobile/` altında bulunur. 15.0.1 emülatör görsel denetimi 100/100; 16.0.0 Bilvion Technology markası, genel asistan, mikrofonla soru yazma, sesli yanıt ve isteğe bağlı bulut fotoğraf çözümünü ekler. Küçük yerel model ChatGPT kalitesinde değildir; fiziksel cihaz ve canlı sınav doğrulaması, üretim imzası bekliyor. [Kurulum](mobile/README.md) · [Yayın kapısı](mobile/RELEASE_CHECKLIST.md).

Bu sürüm mevcut BILVION Focus uygulamasının yayınlanabilir, bağımsız hesaplı dağıtım kopyasıdır. ChatGPT oturumu gerekmez. Kaynak dosyalar, 58 menü, derlenmiş yerel WebLLM çalışma işçisi, PWA, PDF, veri tabanı şema geçişleri ve yeni Android tanılama araçları dahildir.

## Kimlik doğrulama
- Cloudflare Access'in tek kullanımlık e-posta PIN yöntemi kullanılır. Parolalar saklanmaz.
- Başlangıç **yalnızca tek onaylı sahip hesabıdır**. Kayıt formu, herkese açık üyelik veya çok kullanıcılı beta henüz yoktur.
- Sunucu, Access JWT imzasını, sabit takım adresini, uygulama audience'ını, geçerlilik süresini ve beklenen e-postayı doğrular. Uygulama veri tabanında doğrulanmış kullanıcı subject kimliği kullanılır. İstemciden gelen ChatGPT kimlik başlığı kabul edilmez.
- Önizleme adresleri devre dışıdır. Ana Worker adresinin Cloudflare Access ile korunduğunu da doğrula. Access politikası yapılandırılmasa bile API, geçerli onaylı token olmaksızın 403 verir. Ön yüz kaynakları kişisel veri içermez.
- BILVION çevrimdışı kayıtları tarayıcıda bulunur. Oturum kapatma, yerel kayıtları silmez. Ortak bilgisayarda kişisel tarayıcı profilini kullan. Başka kullanıcıları açmadan önce kullanıcıya özel tarayıcı veri ayrımı ayrıca geliştirilmeli.
- ChatGPT hesabı bağımsız yayında gerekli değildir. İsteğe bağlı OpenAI API bağlantısı girişten ayrıdır ve ücret doğurabilir. Bu pakette hiçbir API anahtarı, parola, kullanıcı oturumu veya mevcut veri tabanı yedeği yoktur.

## Kurulum (Windows 11 / PowerShell)
1. https://dash.cloudflare.com/sign-up adresinde kendi Cloudflare hesabını aç. Workers Free ve Zero Trust Free seç. Ücretli plan açma; kota ve kullanım koşullarını panelden doğrula.
2. Node.js güncel LTS yüklü olsun. ZIP'i aç; PowerShell'i bu klasörde çalıştır.
3. Önce `Copy-Item wrangler.example.jsonc wrangler.jsonc` komutuyla yerel yapılandırma oluştur veya dosyayı elle kopyala. Gerçek `wrangler.jsonc` git tarafından yok sayılır. Cloudflare Dashboard → Workers & Pages → D1 bölümünden `bilvion-focus-db` adlı **YENİ** boş veri tabanı oluştur. Kimliğini kopyala, `wrangler.jsonc` içindeki `database_id` yer tutucusunu değiştir. Mevcut başka veri tabanına bağlama.
4. Komutları sırayla çalıştır:
   ```powershell
   npm test
   npx wrangler login
   npx wrangler d1 migrations apply bilvion-focus-db --remote
   npx wrangler deploy
   ```
   Kimlik sağlayıcısı ayarlanana kadar API kapalıdır. İlk deploy ile Worker adresi tanımlanır. Bu adrese kişisel veri yükleme.
5. Cloudflare Zero Trust panelinde takımını oluştur; **One-time PIN** kimlik sağlayıcısını etkinleştir. Workers & Pages üzerinden ilgili `workers.dev` üretim adresini Cloudflare Access ile koru. Access uygulaması için yalnızca kendi e-posta adresini Allow kuralına ekle; Bypass, Everyone veya herkese açık policy ekleme.
6. Zero Trust → Access controls → Applications → ilgili uygulama → Additional settings kısmından Application Audience (AUD) tag'i kopyala. `wrangler.jsonc` içinde:
   - ACCESS_TEAM_DOMAIN: tam takım adresi, örn. https://takimadi.cloudflareaccess.com
   - ACCESS_AUDIENCE: 64 karakterlik uygulama AUD
   - ACCESS_OWNER_EMAIL: PIN alacak e-posta
   değerlerini gir. Bu üç değer uygulamaya ve sana ait olmalıdır. Gerçek ayar değerleri olan dosyayı herkese açık bir depoya yükleme.
7. `npx wrangler deploy` komutuyla tekrar yayımla.
8. Yeni adrese **gizli tarayıcı penceresinde** git. Access ekranı e-posta ve PIN istemelidir. Yetkili e-postayla giriş yap. `/api/status` yolu girişten sonra JSON döndürmelidir. Oturumsuz veya yetkisiz istekler kullanıcı verisini döndürmemelidir. Oturum kapatmayı Sistem Durumu ekranındaki bağlantıyla dene.
9. Yeni adreste Cihaz ve AI doğrulama bölümünden temel testleri çalıştır. PWA önbelleği, Android WebGPU, Türkçe ses tanıma ve gerçek Windows/RTX 4060 testini yeniden yürüt. Sonuç raporlarını kaydet.

Bu paket Cloudflare hesabına henüz yüklenmedi. Gerçek Access PIN ile giriş, Cloudflare Worker yayınlama ve gerçek donanım aygıtları üzerinde ölçüm, kendi hesabındaki dağıtımdan sonra doğrulanmalı. Ücretsiz kotalar ve gerçek hizmet limitleri değişebilir; model indirmeleri internet ve bellek gerektirir. Uygulama tüm cihazlarda yerel yapay zekâ çalışacağını garanti etmez.

## Mevcut verilerini güvenli taşı
Eski BILVION adresinde Tam veri aktarımı bölümünden taşınabilir çalışma alanı arşivini indir. Yeni bağımsız adreste, giriş ve temel kontroller geçtikten sonra Tam veri aktarımı bölümünden içe aktar. Dışa aktarılan kişisel dosyayı yalnızca kendine sakla. D1 kullanıcı kimlikleri değiştiği için eski sosyal/grup sunucu kayıtları otomatik aktarılmaz. Eski adres hesabı ve verileri değişmez.

## Doğrulama
`npm test`: gerçek RSA imza doğrulaması ile doğru oturum, sahte başlık, başka e-posta, yanlış issuer/audience, son kullanma zamanı, erken kullanım, değiştirilmiş token, eksik yapılandırma, bilinmeyen key ve CSRF kontrolü. Ayrıca PWA kaynakları ve Cloudflare dosya düzeni kontrol edilir. SQLite üzerinde dört veri tabanı migration dosyası uygulanmıştır. Cloudflare ortamında dağıtım ve e-posta teslimi henüz yapılmadı.

## Resmî kılavuzlar
- Workers.dev: https://developers.cloudflare.com/workers/configuration/routing/workers-dev/
- Access OTP: https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/
- JWT validation: https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
- D1 migrations: https://developers.cloudflare.com/d1/reference/migrations/
- Workers static asset headers: https://developers.cloudflare.com/workers/static-assets/headers/
- Planlar: https://www.cloudflare.com/plans/zero-trust-services/
