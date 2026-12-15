# BILVION Focus 33.0 — Bağımsız Cloudflare dağıtımı

Bu sürüm mevcut BILVION Focus uygulamasının bağımsız dağıtım adayıdır. ChatGPT oturumu gerekmez. Kaynak dosyalar, 59 menü, derlenmiş yerel WebLLM çalışma işçisi, PWA, PDF, veri tabanı şema geçişleri ve yeni Android tanılama araçları dahildir.

## 32.1 mühendislik sertleştirmesi
- `npm run preflight`: gerekli dosyaları, HTML script varlıklarını, migration sırasını, kimlik doğrulama kontrollerini, güvenlik başlıklarını, gizli yapılandırma ignore kurallarını ve CI adımlarını denetler. Gerçek Cloudflare/cihaz doğrulamalarını ayrıca bekleyen dış kapılar olarak raporlar.
- Ürün boşlukları ve 33+ geliştirme sırası için `docs/PRODUCT_GAP_ANALYSIS_33.md` dosyasına bak.
- Depoda kişisel e-posta, telefon, hesap kimliği, Cloudflare takım bilgisi veya gerçek erişim yapılandırması tutulmamalıdır. Kurulum sırasında bu değerler yalnızca yerel `wrangler.jsonc` veya Cloudflare Dashboard üzerinde tanımlanır; örnek dosyalarda yalnızca yer tutucular kullanılır.

## Kimlik doğrulama
- Cloudflare Access'in tek kullanımlık e-posta PIN yöntemi kullanılır. Parolalar saklanmaz.
- Varsayılan üyelik **davet/allowlist tabanlıdır**. `ACCESS_PUBLIC_SIGNUP` yalnızca açıkça `true` yapıldığında doğrulanmış e-posta PIN girişini herkese açar; bu modda ilk başarılı giriş otomatik olarak `student` rolü alır. Kayıt olmadan kullanım ayrıca guest akışı olarak kalır. Üretimde açmadan önce Cloudflare Access uygulamasının Allow politikasını doğrulanmış e-posta PIN kimlik sağlayıcısına göre yapılandır; Bypass/Everyone-without-auth kullanma.
- Roller yalnızca sunucu yapılandırmasından atanır: sahip hesabı varsayılan `admin`; `ACCESS_ADMIN_EMAILS` ek yöneticileri, `ACCESS_INSTRUCTOR_EMAILS` eğitmenleri belirler. Bu listelerdeki her adres ayrıca `ACCESS_ALLOWED_EMAILS` içinde bulunmalıdır. Çakışan admin/eğitmen tanımları reddedilir; istemci rol seçemez ve kendi yetkisini yükseltemez. Varsayılan diğer davetliler `student` rolündedir.
- Sunucu, Access JWT imzasını, sabit takım adresini, uygulama audience'ını, geçerlilik süresini ve `ACCESS_ALLOWED_EMAILS` allowlist'ini (sahip e-postası daima dahildir) doğrular. Uygulama veri tabanında doğrulanmış kullanıcı subject kimliği kullanılır. İstemciden gelen ChatGPT kimlik başlığı kabul edilmez.
- Önizleme adresleri devre dışıdır. Ana Worker adresinin Cloudflare Access ile korunduğunu da doğrula. Access politikası yapılandırılmasa bile API, geçerli onaylı token olmaksızın 403 verir. Ön yüz kaynakları kişisel veri içermez.
- BILVION çevrimdışı kayıtları tarayıcıda bulunur. Oturum kapatma, yerel kayıtları silmez. Ortak bilgisayarda kişisel tarayıcı profilini kullan. Aynı cihazı paylaşan kullanıcılar ayrı tarayıcı profili kullanmalıdır; yerel tarayıcı depolaması cihaz/profil kapsamındadır.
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
5. Cloudflare Zero Trust panelinde takımını oluştur; **One-time PIN** kimlik sağlayıcısını etkinleştir. Workers & Pages üzerinden ilgili `workers.dev` üretim adresini Cloudflare Access ile koru. Access uygulamasının Allow kuralına yalnızca `ACCESS_ALLOWED_EMAILS` içindeki e-postaları ekle; Bypass, Everyone veya herkese açık policy ekleme.
6. Zero Trust → Access controls → Applications → ilgili uygulama → Additional settings kısmından Application Audience (AUD) tag'i kopyala. `wrangler.jsonc` içinde:
   - ACCESS_TEAM_DOMAIN: tam takım adresi, örn. https://takimadi.cloudflareaccess.com
   - ACCESS_AUDIENCE: 64 karakterlik uygulama AUD
   - ACCESS_OWNER_EMAIL: sahip hesabının PIN alacağı e-posta
   - ACCESS_PUBLIC_SIGNUP: herkese açık e-posta ile kayıt için yalnızca bilinçli olarak true; varsayılan false
   - ACCESS_ALLOWED_EMAILS: isteğe bağlı, virgülle ayrılmış davetli e-posta listesi (en fazla 100); Cloudflare Access Allow policy ile aynı kullanıcıları tanımla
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
