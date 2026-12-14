# BILVION Focus — Product Gap Analysis & Roadmap 33+

Bu belge 32.0.0-rc.1 deposunun mevcut kodu ve RELEASE_STATUS/LOCAL_QA kayıtları üzerinden hazırlanmıştır. “Mevcut” ifadesi kaynak kodunda veya testlerde karşılığı bulunan özelliği; “doğrulanmadı” ifadesi gerçek hizmet/cihaz üzerinde kanıtlanmamış özelliği belirtir.

## Ürün ilkeleri

1. Mevcut 58 menü ve kullanıcı verileri korunur; yeni özellikler var olan Atlas, APEX, Synapse, Viva, Ultra Pro, Voyager, Nexus ve Device Lab akışlarına bağlanır.
2. Aynı işi yapan ikinci bir modül oluşturulmaz. Yeni kabiliyet önce mevcut modüle eklenir.
3. Yerel çalışma varsayılandır. Buluta veri aktarımı açık rıza ister; yerel AI hatası sessizce buluta geçişe neden olmaz.
4. Öğrenci yanıtı, kişisel not, PDF metni, ses kaydı ve API anahtarı gereksiz yere loglanmaz veya yedeklere eklenmez.
5. “Test geçti” ile “gerçek cihazda doğrulandı” ayrı raporlanır.
6. Ana dala doğrudan büyük mimari değişiklik yapılmaz; her faz ayrı dal, test ve inceleme ile ilerler.

## Mevcut kapsam — yeniden yapılmayacaklar

| Alan | Mevcut temel |
| --- | --- |
| Odak ve görev yönetimi | Pomodoro, görevler, oturumlar, günlük/haftalık istatistik |
| PDF ve ders kaynakları | Atlas PDF/metin okuma, sayfa ilerlemesi, yer imi, not, kaynak arama |
| Soru ve sınav | Kitapçık üretimi, soru bankası, APEX sınavı, optik cevap ve analiz |
| Hatırlama | Synapse aktif hatırlama, aralıklı tekrar, kanıt birleştirme |
| Sözlü sınav | Viva ve Voice, kaynaklı değerlendirme, takip soruları, rıza kontrollü AI |
| Planlama | Voyager müfredat, hedef, takvim ve çakışma kontrollü öneri |
| Akıllı öneriler | Ultra Pro çok modüllü öneri ve planlama |
| Veri taşıma | Yerel arşiv, yedek, Nexus birleştirme/çakışma koruması |
| Çalışma grupları | Grup hedefleri, arkadaşlar ve WebRTC sinyal odası altyapısı |
| Cihaz tanılama | Device Lab ve Android kurtarma kontrolleri |
| Yerel AI | WebLLM/WebGPU sağlayıcı sınırı ve cihaz testleri |

## P0 — 32.x yayın güvenilirliği

### Tamamlanan bu dal kapsamı
- [x] Release preflight komutu: zorunlu dosyalar, HTML script referansları, migration sıra kontrolü, JWT güvenlik kontrolleri, güvenlik başlıkları, secret ignore ve CI bağlantısını denetler.
- [x] Preflight için otomatik test ve CI adımı.
- [x] Dış ortam doğrulamalarını kaynak kodu testlerinden ayrı “pending” olarak raporlama.

### Yayın öncesi hâlâ gerekli
- [ ] Cloudflare hesabında Worker ve D1 dağıtımı; gerçek Access OTP ile giriş.
- [ ] Yedek geri yükleme tatbikatı: yeni boş D1 üzerinde migration, yedek yükleme, geri okuma ve checksum karşılaştırması.
- [ ] Windows 11 + RTX 4060 üzerinde gerçek WebGPU adaptör, model yükleme, 3+ tekrar benchmark ve bellek ölçümü.
- [ ] Desteklenen gerçek Android cihazlarda WebGPU, mikrofon, Türkçe STT/TTS ve PWA yeniden test.
- [ ] Gerçek iOS Safari/PWA testi; desteklenmeyen yetenekleri açıkça işaretleme.
- [ ] Ağ kesintisi, 5xx, kota dolması, depolama dolması ve yarıda kesilen yedek senaryoları.
- [ ] Release öncesi güvenlik gözden geçirmesi ve dışa aktarılmış raporlarda hassas veri taraması.

## P1 — Eksik ürün kabiliyetleri

### 1. Çok kullanıcılı hesap ve veri izolasyonu
Durum: **Davet/allowlist temeli eklendi; tam hesap izolasyonu ve yaşam döngüsü henüz tamamlanmadı.**
- [x] Üye e-posta allowlist'i, doğrulanmış Cloudflare Access JWT subject kimliği ve kullanıcı başına sunucu kimliği.
- [ ] Yerel kayıt anahtarlarını kullanıcı kimliğiyle adlandırma; hesap değişiminde yanlış profile ait verinin görünmesini engelleme.
- [ ] Sunucu tablolarında kullanıcı/tenant kapsamı ve her sorguda yetki kontrolü.
- [ ] Kullanıcıya özel yedek, geri yükleme, dışa aktarma ve hesap silme.
- [ ] Eşzamanlı cihaz yazmalarında CAS/çatışma çözümü; oturum ve cihaz listesi.
- [ ] Çok kullanıcılı beta açılmadan önce iki hesapla izolasyon ve yetkisiz erişim testleri.

### 2. Eğitmen / sınıf çalışma alanı
Durum: **Grup ve oda altyapısı var; tam LMS/eğitmen iş akışı yok.**
- [ ] Eğitmen, yardımcı eğitmen ve öğrenci rolleri.
- [ ] Sınıf davet kodu, katılım onayı, sınıf arşivleme ve üye yönetimi.
- [ ] Kaynak/kitapçık/deneme atama; son tarih ve deneme politikası.
- [ ] Sınıf düzeyinde toplu konu başarı görünümü; öğrencilerin özel notları ve bireysel cevapları varsayılan olarak gizli.
- [ ] Öğrenciye özel geri bildirim ve yalnızca açıkça paylaşılan sonuçların eğitmene görünmesi.
- [ ] LTI 1.3 / SCORM entegrasyonu ancak kimlik ve sınıf yetkilendirmesi tamamlandıktan sonra.

### 3. Öğrenme deneyimi ve analitik
Durum: **Learning Insights, Ultra Pro ve APEX ölçümleri entegre; açıklanabilir rapor ve gecikmeli kazanım ölçümü geliştirilmeli.**
- [ ] Haftalık öğrenme raporu: gerçek odak dakikası, konu bazlı doğruluk, tekrar yükü, tamamlanan hedefler.
- [ ] Her öneride “neden bu öneri?” açıklaması ve hangi kayıtların kullanıldığının gösterilmesi.
- [ ] Öğrencinin kendi belirlediği sınav tarihi/hedefine göre konu kapsama tahmini; tahmin belirsizliğini gösterme.
- [ ] Kaynak kalitesi/kanıt kapsamı düşükse AI soru üretimini durdurma veya kullanıcıdan PDF sayfası doğrulaması isteme.
- [ ] Öğrenme kazanımını yalnızca süre/XP ile değil, gecikmeli hatırlama ve yeni soru performansıyla ölçme.
- [ ] AI değerlendirme puanlarını resmi not gibi göstermeme; öğrenci öz değerlendirmesini AI tahmininden ayırma.

## P2 — Erişilebilirlik, dayanıklılık ve entegrasyon

### Erişilebilirlik ve yerelleştirme
- [ ] WCAG 2.2 AA denetimi: klavye, odak görünürlüğü, ekran okuyucu, renk kontrastı, hata duyuruları.
- [ ] Metin büyütme, yüksek kontrast, azaltılmış hareket ve dokunma hedefi kontrolleri.
- [ ] Türkçe/İngilizce dil kapsamı: dinamik hata mesajları, PDF araçları ve tüm yeni modüller.
- [ ] Mobil/tablet kırılımında 58 menünün tamamı için görsel regresyon.

### Bildirim ve takvim
- [ ] Kullanıcı izinli tekrar/oturum hatırlatmaları; sessiz saatler ve kolay kapatma.
- [ ] Bildirimlerin cihazlar arası yinelenmesini engelleme.
- [ ] Takvim sağlayıcı entegrasyonu yalnızca kullanıcı seçimi ve OAuth kapsamlarıyla; ICS dışa aktarma mevcut işlevini koruma.

### Operasyon ve kalite
- [ ] CSP'yi önce Report-Only modunda ölç; inline script mimarisi ayrıştırılmadan zorlayıcı politika uygulama.
- [ ] Hata izleme için içeriksiz/anonim teknik olaylar; soru, not, PDF, ses ve token içeriğini toplama.
- [ ] Gerçek tarayıcı Playwright akışları ve ekran görüntüsü regresyonları.
- [ ] D1 sorgu indeksleri, kota/performans ölçümü ve yük testi.
- [ ] Sürüm/geri alma, migration geri dönüş planı ve olay müdahale rehberi.

### Native mobil
- [ ] Önce PWA fiziksel cihaz matrisi; ardından Android imzalı paket ve iOS dağıtım kararı.
- [ ] Native AI adaptörü, model bütünlüğü kontrolü, termal/bellek sınırları ve iptal edilebilir indirme.
- [ ] Native uygulama hazır olmadan APK/IPA veya çevrimdışı GPU desteği iddiasında bulunma.

## Sıralı uygulama planı

| Sürüm | Hedef | Çıkış ölçütü |
| --- | --- | --- |
| 32.1 | Release preflight ve CI sertleştirme | Preflight + mevcut QA yeşil |
| 32.2 | Cloudflare dağıtım ve yedek geri yükleme | OTP, D1, geri yükleme tatbikatı |
| 32.3 | Fiziksel cihaz doğrulama | Windows/Android/iOS sonuç matrisi |
| 33.0 | Kullanıcı izolasyonu tasarımı ve güvenlik | Tehdit modeli, migration planı, iki hesaplı test |
| 33.1 | Eğitmen/sınıf MVP | Rol ve veri erişim testleri |
| 34.0 | Açıklanabilir öğrenme raporları | Kaynaklı öneri, gecikmeli öğrenme ölçümü |
| 35.0 | Native mobil ve LMS entegrasyonları | İmzalı cihaz testleri ve entegrasyon kabulü |

## Kabul ilkeleri

- Yeni bir modül eklenmesi tek başına tamamlanma sayılmaz; mevcut menülerle veri akışı ve yedek uyumu test edilir.
- Eski yedekler geriye uyumlu okunur; yeni alanlar varsayılan değerlerle eklenir.
- Başarısız kayıt/ithal/AI isteği mevcut taslağı ve önceki doğru veriyi silmez.
- Her kritik iş akışında iptal, yeniden deneme, boş veri, bozuk dosya, kota ve çevrimdışı senaryosu bulunur.
- Fiziksel cihaz veya gerçek bulut testi yapılmadıysa sonuç “doğrulanmadı” kalır.


## TUS preparation center — first implementation
- Added a dedicated TUS preparation view within the existing exam navigation.
- Added a structured basic-sciences and clinical-sciences curriculum map with discipline-level subtopics.
- Added local subject progress states (not started, studying, review, completed), search and progress metrics.
- Added a bounded 7–60 day personal study route that prioritizes review and incomplete subjects.
- Added separate basic/clinical mock-result logging with a transparent practice net calculation; it is not an official ÖSYM score prediction.
- Added direct links to the existing booklet, adaptive exam and mistake-review workflows rather than duplicating those systems.
- The curriculum is an editable study taxonomy, not an official ÖSYM weighting or question blueprint. Always verify current exam format and dates against the current ÖSYM guide.


### TUS preparation center — calendar and study loop
- The 7–60 day route schedules two daily study blocks and cycles through unfinished subjects, converting subsequent exposures into spaced revision.
- The preview can transfer non-conflicting blocks into the existing study calendar; collisions and capacity limits are skipped rather than overwriting existing work.
- The learner can log Basic and Clinical Sciences practice results separately. Net figures are clearly labeled as a local practice estimate, not an official ÖSYM score.

- Added separate 100-question TUS Basic Sciences and Clinical Sciences presets to the existing immersive exam hall. The user must set the exam duration and current rules from the applicable ÖSYM guide; the preset does not claim an official duration.


### TUS original question practice — first content set
- Added 15 original five-option practice questions split between Basic and Clinical Sciences, with topic and difficulty filters.
- Answers reveal explanations and a source-topic label only after selection.
- Incorrect questions are saved to a device-local wrong-answer list and can be filtered for another practice round.
- The question bank is explicitly labeled as original educational material, not official ÖSYM questions. Medical explanations should be reviewed against current references.


### TUS question practice — initial bank
- Added 30 original five-option questions: 13 in Basic Sciences and 17 in Clinical Sciences.
- Added section, subject and difficulty filters; immediate answer feedback; mechanism-based explanations; a device-local wrong-answer list; and practice accuracy tracking.
- This is a starter set to validate the workflow, not a full TUS bank or a substitute for current textbooks, guidelines or official exam materials.


### TUS spaced repetition — incremental learning loop
- Added a review scheduler with four learner recall grades (Again, Hard, Good, Easy), configurable ease factor, interval progression, and due dates.
- Learners rate recall after seeing the explanation; the question is scheduled independently of whether the selected answer was correct.
- Added a due-review filter and a count of questions awaiting review. Review state remains local to the device.
- The scheduler is a lightweight SM-2-inspired study aid, not a validated clinical learning-outcome measure.

- Expanded the starter bank to 30 questions across anatomy, histology, embryology, physiology, biochemistry, microbiology, pathology, pharmacology, immunology, genetics, public health, biostatistics and core clinical specialties.

- Added a user-triggered JSON export for local question attempts, wrong-question IDs and spaced-repetition schedule so device-local study progress can be backed up.


### Timed TUS mock exam — initial simulation
- Added a timed exam mode with 10/20/30 question presets, mixed/basic/clinical selection, countdown timer, question palette, previous/next navigation, answer selection and mark-for-review state.
- Submission shows correct/wrong/blank counts, a percentage score, topic-level performance and per-question explanations; wrong answers do not subtract from correct answers.
- Exam history is saved locally and can be exported as JSON.
- The current bank has 30 original questions, so this is a 30-question maximum starter simulation, not a 100-question full-length TUS exam or an official ÖSYM score.

### TUS bank expansion — 45 original questions
- Added 15 additional clinical questions covering cardiology, endocrine emergencies, nephrology, infectious diseases, obstetrics, surgery, hematology, pulmonology, neurology, pediatrics and emergency medicine.
- Updated the mock exam presets to 10/20/30/40/45, with a 45-question maximum for the mixed bank; section-specific exams remain limited by available questions.
- Added tests for the expanded bank and representative new answer keys. Content remains educational starter material requiring ongoing faculty/reference review.


## 33.0 roadmap integration — implementation status (2026-12-15)

The following work is integrated on `feature/33-roadmap-integration`, stacked on the platform-hardening branch. This status distinguishes source implementation from external release verification.

| Roadmap item | Source status | Remaining acceptance gate |
| --- | --- | --- |
| TUS preparation UI | Integrated: curriculum, progress, calendar route, mock-exam UI, question practice and review scheduling | Starter bank currently contains 45 original questions; faculty review and broader content coverage remain |
| Learning analytics | Integrated: topic aggregates, sample-aware confidence bounds, objective/subjective separation and bounded daily recommendations | Browser accessibility and cross-device validation |
| PDF-grounded AI | Integrated with existing Atlas/local study flow: page references, evidence mapping and invalid-source rejection | Real PDF corpus quality, scanned-PDF/OCR and model-output review |
| Multi-user security | Invite-only email allowlist added to verified Cloudflare Access JWT gate; owner-only remains the default when the allowlist is empty | Configure matching Cloudflare Access policy; verify two independent accounts, local browser profiles, backup/export and account lifecycle |
| Study groups | Existing group membership, goals and progress routes retained and connected to the learning experience | Teacher/assistant/student roles, assignments, moderation and privacy-filtered class reporting remain future work |
| Mobile | Existing responsive breakpoints, PWA shell and mobile-aware flows retained in the integrated app | Physical Android/iOS matrix, accessibility audit and native signed builds |

### Validation boundary
- GitHub Actions build, unit/backend suite, release preflight and SQLite migration checks are required for this branch.
- Synthetic DOM startup tests are not a substitute for real-browser visual/accessibility testing.
- No Cloudflare production deployment, real OTP delivery, multi-account live test, physical GPU benchmark or native package signing is performed by this source-control change.
- Do not advertise this branch as a fully verified public multi-user release or as a full-length official TUS question bank.
