# BILVION Focus 16.0.0 — Google Play yayın taslağı

Marka: Bilvion Technology · Ürün: Bilvion Focus.

Ürün konumu: öğrenciler, sınava hazırlananlar ve kişisel öğrenme yapanlar için yerel öncelikli, sade çalışma alanı. Hesap gerektirmez. Reklam, üyelik, topluluk ve hesap eşitlemesi sunulmaz. Bulut AI, merkezi geçit doğrulanıp devreye alındıktan sonra sunulabilir.

## Mağaza metni

- Ad: BILVION Focus
- Kategori önerisi: Productivity / Verimlilik
- TR kısa açıklama: Odaklan, derslerini planla, PDF'lerini çalış ve öğrendiklerini tekrar et.
- EN short description: Focus, plan your study time, read PDFs and review what you learn.

TR uzun açıklama:

BILVION Focus ile kendi çalışma ritmini oluştur. Odak sayacın, görevlerin, haftalık planın ve ders kaynakların aynı çalışma alanında.

• Günlük akış: Planlanan blok, öncelikli görev veya tekrar bekleyen kartı bul; doğrudan odak oturumuna geç.
• Kütüphane: Klasik, gündüz veya gece çalışma sahnesini seç; isteğe bağlı ortam sesiyle derin odaklan.
• Sınav rotası: Tarih, günlük süre ve konu listene göre yeni konuları ve zamanı gelen tekrarları sırala. Konu başına gerçek deneme kanıtını ve hedef doğruluğu karşılaştır; yanlış ve boş sorularla mini prova yap. Sınav sonucu garantisi verilmez.
• Odak: Pomodoro seansları, kısa ve uzun molalar, günlük süre hedefi ve isteğe bağlı seans bildirimleri.
• Plan: Günlük görevleri ve çalışma bloklarını düzenle.
• Kaynaklar: PDF ve metin dosyalarını cihazında sakla, PDF okuyucuyla çalış, not ve yer imi ekle.
• AI çalışma asistanı: Metinleri çevrimdışı özetle, kaynak cümlelerinden kart ve prova oluştur, çalışma planı hazırla. Uyumlu telefonlarda bir defalık model kurulumu sonrasında CPU tabanlı yerel dil modeliyle sohbet et; WebGPU veya kişisel API anahtarı gerekmez. Model yanıtları hata içerebilir.
• Sınav salonu: Fotoğraflı ortamda süreli prova yap, kendi kitapçığın veya soru bankanla çalış, optik formu doldur, netini ve zaman kullanımını incele. Basılı kitapçıklar için cevap anahtarı gerekir. Resmî sınav veya gözetmen uygulaması değildir.
• Öğrenme: Kartlar oluştur, soru bankanı düzenle, denemeleri çöz ve yanlışlarını tekrar et.
• İlerleme: Tamamlanan gerçek odak sürelerini ve 7/30 günlük çalışma geçmişini izle.
• Tercihler: Açık/koyu tema, kişiselleştirilebilir kısayollar, isteğe bağlı Android widget'ı, yerel kayıt yedekleme.

Temel çalışma araçları çevrimdışı kullanılabilir. Ses tanıma desteği cihazın konuşma hizmetine ve izinlerine bağlıdır. Hesap eşitlemesi yoktur. Cihaz içi AI, uyumlu CPU/WASM, yeterli bellek ve model indirme gerektirir; bulut AI ancak canlı hizmet doğrulandıktan sonra mağaza metnine eklenmelidir.

EN full description:

Build a study rhythm that works for you. BILVION Focus brings your focus timer, tasks, weekly plan and study resources into one workspace.

• Daily flow: Find the next scheduled block, priority task or due card and start a focus session.
• Focus: Pomodoro sessions, short and long breaks, a daily goal and optional session notifications.
• Plan: Organize daily tasks and study blocks.
• Resources: Keep PDF and text files on your device, read PDFs, add notes and bookmarks.
• AI study assistant: Summarize text offline, create source-backed cards and recall practice, prepare study plans. Chat with an optional on-device language model on compatible phones.
• Learn: Create flashcards, organize your question bank, take practice exams and review mistakes.
• Progress: Track completed focus time and real 7- or 30-day study records.
• Preferences: Light and dark themes, customizable shortcuts, an optional Android widget and local backups.

Core study tools work offline. Speech recognition depends on the device's speech service and permissions. Account sync is not provided. On-device generative AI requires a compatible CPU/WASM runtime, sufficient memory and a model download; advertise cloud AI only after live validation.

## Sürüm notları
TR: Yeni çalışma stüdyosu, günlük sıradaki adım, AI özetini ders notuna kaydetme, sadeleştirilmiş model kurulumu.
EN: New study studio, suggested next step, save AI summaries into study notes, simpler model setup.

## Yayın varlıkları
- 512 × 512 RGBA ikon; 1024 × 500 RGB tanıtım grafiği.
- Gerçek 6.0 Android ekran görüntüleri emülatör cihaz testinden sonra seçilmeli (odak, plan, PDF, tekrar, tema). Chromium önizlemeleri yalnız tasarım doğrulaması içindir. [Gizlilik politikası taslağı](PRIVACY_POLICY_DRAFT.html) yayıncı iletişim bilgisi doğrulanmadan yayımlanmamalıdır.
- Test kullanıcılarına gerçek, tarafsız geri bildirim sorun. Puan/yorum karşılığında ödül, olumlu yorum şartı veya garanti edilen mağaza sıralaması yok.

## Yayın kapısı
- Üretim kimliği: com.bilvion.focus; versionName 16.0.0; versionCode 28; min API 26; hedef API 37. Önizleme APK ayrı kimlik taşır.
- Play Console'da hedef API şartını tekrar doğrula. 31.08.2026 itibarıyla yeni uygulama/güncellemeler için API 36 veya üzeri talep edilir.
- Geliştirici adı ve yayın/destek e-postası sahibinden doğrulanacak. Gizlilik politikasının TR/EN metnini, iletişim adresini ve yürürlük tarihini kesinleştir; erişilebilir HTTPS sayfası yayınla; uygulama içinden ve mağazadan erişimi test et.
- Veri güvenliği formunu tüm gerçek veri akışları (işletim sistemi ses sağlayıcısı, olası ağ istekleri, açık kullanıcı dışa aktarma, yerel veriler) doğrulanmadan kesinleştirme. Android izinlerini Play Console beyanıyla eşleştir.
- Release AAB geliştiricinin upload key'i ile imzalanacak; Play App Signing kurulacak. Debug sertifikası veya anahtar dosyası yayın için kullanılmaz.
- Dahili test / Play ön yayın raporu (crash/ANR, büyük yazı, TalkBack, telefonlar/tablet) / geri bildirim düzeltmeleri tamamlanmalı. Yeni kişisel hesaplarda ilgili kapalı test şartı (12 testçi, 14 gün kesintisiz katılım), üretim erişimi başvurusu ve Play incelemesi uygulanabilir.
- İlk yayında kullanıcı verisi kaybı, sayaç kaydı çoğalması, izin zorlaması, bozuk PDF'de kilitlenme, yanıltıcı reklam/AI metni, temel akışlarda çökme kabul edilmez.

Resmî kaynaklar (16.12.2026):
https://support.google.com/googleplay/android-developer/answer/11926878
https://support.google.com/googleplay/android-developer/answer/14151465
https://support.google.com/googleplay/android-developer/answer/10144311
https://support.google.com/googleplay/android-developer/answer/9866151

## 2.2 yerel AI farkı
- İnternet veya API anahtarı istemeyen yerel kaynak özetleme, hafıza kartı, kaynak cümlesi eşleştirme ve plana öncelik verme. Üretken dil modeli değildir; opsiyonel cihaz içi Qwen ayrı seçilir ve ilk model indirmesi ister.
- Gerçek Android 6.0 testi tamamlanmadan mağaza ekran görüntülerini cihaz görüntüsü olarak sunmayın.

- Üretken AI için cihaz üzerindeki gerçek üretim, uygunsuz çıktı önleme ve uygulama içinden işleyen bildirim/inceleme (yalnız rapor kopyalama yeterli değildir) yayın öncesi doğrulanmalıdır.
- Android uygulama kalite esasları: https://developer.android.com/quality ; https://developer.android.com/docs/quality-guidelines/core-app-quality
