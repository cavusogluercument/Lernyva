# BILVION Focus — Önizleme

## Yerel arayüz

Node veya Python ile yalnızca web dizinini sunun. Örnek: `python -m http.server 8080 --bind 127.0.0.1 --directory web`. http://localhost:8080 adresini açın. API, kimlik doğrulama ve bulut verileri bu statik önizlemede çalışmaz; gerçek kişisel veri kullanmayın.

## Cloudflare Workers Preview

Wrangler 4.135.0 veya üzeri gerekir. Yerel, git tarafından yok sayılan wrangler.jsonc yapılandırmasını örnek dosyadan oluşturun. Preview için ayrı D1 veritabanı, ayrı Access uygulaması/audience ve test kullanıcıları kullanın. Üretim veritabanını bağlamayın. Preview yapılandırması ve Access koruması doğrulanmadan yayınlamayın. OpenAI anahtarı ve ücretli AI çağrıları varsayılan olarak kapalı kalmalıdır.

Resmi kurulum: https://developers.cloudflare.com/workers/previews/get-started/

Yapılandırma doğrulandıktan ve hesap sahibi onayladıktan sonra `npx wrangler preview --name bilvion34` ile önizleme oluşturulabilir. Çıktıdaki gerçek URL kaydedilmelidir. Bu belge bir dağıtım yapmaz.

## Yayın kapıları

- Ayrı test D1 ve migrasyon doğrulaması.
- Access koruması ve hesap izolasyonu.
- Mobil ve masaüstü tarayıcı testi.
- Yedekleme, geri yükleme ve senkronizasyon testi.
- Ücretli kaynaklar için açık onay; GitHub Actions kotası korunur.
- main dalına birleştirme yapılmaz.
