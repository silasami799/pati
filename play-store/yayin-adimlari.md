# DostiGo - Google Play yayın adımları

## 0. Başlamadan önce (bir kez)
- Paket adı com.dostigo.app Play'e ilk yüklemeden sonra DEĞİŞTİRİLEMEZ. Başka bir ad istiyorsan app.json içinde ios.bundleIdentifier ve android.package alanlarını şimdi değiştir.
- Kurumsal e-posta, telefon ve adres hazır olsun. src/config.ts içindeki SELLER_* alanlarını doldur.
- Gizlilik politikası ve siteyi (site klasörü) bir yerde yayınla. Netlify Drop, Cloudflare Pages veya GitHub Pages ücretsiz çalışır. Play formuna gizlilik URL'si gerekir.
- Simge dosyaları: assets/images içinde icon.png (1024x1024), android-icon-foreground.png, android-icon-background.png, android-icon-monochrome.png, splash-icon.png. Seçtiğin ikon konseptiyle bunları yenileyeceğiz.

## 1. Test APK (telefonda deneme)
Terminalde proje klasöründe:
  npm install -g eas-cli
  eas login
  eas build:configure   (sorarsa Android seç)
  eas build -p android --profile preview
Bitince çıkan bağlantıdan APK'yı telefonuna indirip kurabilirsin.

## 2. Yayın paketi (AAB)
  eas build -p android --profile production
İlk seferde imzalama anahtarını (keystore) EAS'in oluşturmasına izin ver. Yedeği EAS'te durur.

## 3. Play Console
1. Uygulama oluştur: ad DostiGo, dil Türkçe, uygulama, ücretsiz.
2. Dahili test (Internal testing) kanalına AAB'yi yükle, test kullanıcılarını ekle.
3. Kişisel hesapsa: üretime çıkmadan önce kapalı testte en az 12 test kullanıcısı ve 14 gün şartı var.
4. Uygulama içeriği formları: gizlilik politikası URL'si, reklam yok beyanı, hedef kitle (yetişkin), veri güvenliği (play-store/magaza-metni.md içindeki özeti kullan), hesap silme (uygulama içi Profil > Hesabımı sil + web adresi).
5. Mağaza kaydı: kısa/uzun açıklama (magaza-metni.md), 512x512 ikon, 1024x500 öne çıkan görsel, en az 2 ekran görüntüsü.
6. Gönderime al ve incelemeyi bekle.

## 4. Sonraki güncellemeler
app.json içinde version değerini artır (ör. 1.0.1), sonra production build al. versionCode'u EAS otomatik artırır.

## Not
Premium abonelik uygulama içinde satılacaksa Google Play Faturalandırma gerekir (iyzico yalnızca fiziksel ürünler için). Şimdilik Premium elle verildiği için bu ek iş sonraya kalıyor.
