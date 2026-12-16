# BILVION Focus 1.5.0 — Gerçek Android emülatör denetimi ve düzeltmeler

**16 Aralık 2026 · Android paket sürümü 1.5.0, versionCode 6**

## 1.4.0 gerçek emülatör kanıtı

Kullanıcıdan gelen `BILVION_Emulator_20261216_201808.zip` arşivi sağlamdır. ADB ekran tamponu çekimi ve WebView CDP gezinmesi sonucunda **58 ana görünümün iki temada 116/116 PNG'si**, 0 çekim hatasıyla alındı. Cihaz: `sdk_gphone64_x86_64`, Android API 37; fiziksel ekran 1080×2400, 420 dpi; CSS viewport 411×914. Belge yatay taşması 0/116. Her iki temadaki tüm ekranların temas sayfaları görsel olarak incelendi. Başlangıç/boş veri durumları görülür; çekim işlemi tüm düğmelerin işlevini, native izinleri, klavyeyi, bildirimleri veya TalkBack'i sınamaz.

### Gözlenen sorunlar ve 1.5.0 uygulaması

| Öncelik | 1.4.0 emülatör bulgusu | 1.5.0 çözümü |
|---|---|---|
| P0 | Koyu temada durum çubuğu saat ve simgeleri düşük kontrastlı; OS görünümüne göre siyah kaldı. | FocusTools native theme bridge, `WindowInsetsControllerCompat` ile durum ve navigation bar ikonlarını uygulama temasıyla eşler; başlangıç, tema değişimi ve yaşam döngüsü dönüşünde uygular. Gerçek emülatörde yeniden doğrulanmalı. |
| P1 | Ana ekran hızlı erişim etiketleri alt dock sınırına yakın; fiziksel kenar boşlukları ilk görünümü daraltıyor. | İç kart, sayaç ve hızlı erişim boşlukları kısaltıldı; düğme hedefleri korundu. |
| P1 | Ultra, APEX ve cihaz laboratuvarı çok sayıda form ve raporu aynı uzun sayfada gösteriyor. | Dört görev temelli seçim; var olan makul gruplara ayrılmış panel/formlar, kayıt/sorgu/olay işleyicileri korunur. DeviceLab test durumu ve durdurma düğmesi tüm bölümlerde erişilebilir. |
| P1 | İkincil sayfalarda alt menü hiçbir etkin alan göstermiyor; uzun üst başlık bazen satıra taşıyor. | Menü alanı ikincil ekranda seçili görünür, üst başlık bir satırda kalır. |
| P1 | Yönetimde sahip olunan çevrimiçi odalar; sağlıkta web sürümü 32.0 ve hesap logout bağlantısı; koçta bağlı olmayan AI. | Yerel yönetim ve paket sürümü öne alındı; web hesabı, odalar ve bağlanılmamış koç AI kontrolü saklandı; yerel planlayıcı korunur. |
| P1 | Kaynağı veya soru verisi olmayan Atlas, Tutor, Recovery ve kitapçık laboratuvarı kullanıcının sonraki adımını belirsiz bırakıyor. | Gerçek kaynak, soru bankası, deneme ve PDF ekranlarına doğrudan kısayollar. |

## Görsel ölçümler

Farklı çalışma ortamları doğrudan piksel kıyasına uygun değildir. Aşağıdaki ilk sütun kullanıcının gerçek 1.4.0 emülatörü; diğer iki sütun aynı 412×915 Chromium paket ön yüzü koşulunda ölçülen sürümlerdir. 1.5.0 varsayılan bölüm yüksekliğidir; diğer alanlar kaldırılmamış, sekmelere dağıtılmıştır.

| Ekran | 1.4.0 gerçek emülatör | 1.4.0 Chromium | 1.5.0 Chromium | Eş koşulda düşüş |
|---|---:|---:|---:|---:|
| Ana sayfa | 2463 | 2423 | 2371 | %2,1 |
| Ultra | 4828 | 4812 | 1712 | %64,4 |
| APEX | 4209 | 4290 | 1691 | %60,6 |
| Cihaz laboratuvarı | 5455 | 5507 | 2343 | %57,5 |

1.5.0: 58 ana görünüm + 9 ek bölüm/görünüm = 67 × iki tema = 134 Chromium PNG. 412 px iki tema ve 320/360 px koyu tema olmak üzere 268 yerleşim ölçümü. 0 sayfa JS hatası, 0 document yatay taşması, denetlenen görünür form/düğmelerde 44 CSS px altı yükseklik 0 (checkbox, radio, range ve görünür olmayan düğmeler hariç).

## 1.5.0 doğrulaması

- Android Gradle debug APK + unsigned release AAB: başarılı, arşiv bütünlüğü sağlam, paket içinde 77 web dosyası hazır kaynaklarla byte eşleşti. APK doğru sürüm/kimlik ve v2 imza içeriyor.
- 1.4.0 ve 1.5.0 debug APK SHA-256 sertifika parmak izi aynı: `cbad8fe685b02799af279b5aa137783ea9267b32398fbce6a3062d2973283104`. Güncelleme APK'sı mevcut bu imzayla kurulu sürümü kaldırmadan kurulacak biçimde hazırlanmıştır; kullanıcının emülatöründe yükseltme sonucu henüz doğrulanmamıştır.
- Mobil birim testleri 15/15; kök testleri 27 geçti; preflight 43/43 kaynak kontrolü ve 4 harici kapı açık.
- Chromium smoke PASS: temanın native köprü stub'una aktarılması, yeni bölüm erişimleri, menu durumları, yerel fonksiyonlar, PDF okuma, sayaç/planlama, kalıcı kayıt ve önceki regresyonlar.
- Güncel capture script 3 yeni çalışma alanında 9 ek görünümü her temada tarayacak; 134 gerçek PNG hedefi. Söz dizimi kontrol edildi. 1.5.0 emülatör çalıştırması henüz yapılmadı.

## Açık işler

1. 1.5.0 yükseltmesinde yerel veriyi koruma ve Android API 37 koyu/açık sistem çubuğu simgeleri, hızlı erişim ve 9 alt bölümün gerçek cihaz çekimi.
2. Native UI etkileşimi: Android klavyesi, geri tuşu, ekran döndürme, erişilebilirlik ve font ölçekleme, bildirim/alarm/widget, dosya seçici ve mikrofon.
3. Immersive Library (1.4 gerçek 3761 px), PDF kitapçığı (3104 px), Atlas (2682 px) ve Voyager (2576 px) için sonraki görev temelli iyileştirmeler. Uzunluğu kısaltmak adına işlev saklanmamalı.
4. Bulut/AI, kullanıcı hesabı/eşitleme, canlı odalar, yerel model performansı ve üretim imzalama henüz kabul edilmiş işler değildir. iOS ve fiziksel Android cihaz testi tamamlanmadı.
