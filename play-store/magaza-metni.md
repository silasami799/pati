# DostiGo - Google Play mağaza metni (taslak)

## Uygulama adı (en fazla 30 karakter)
DostiGo: Evcil Hayvan Bakımı

## Kısa açıklama (en fazla 80 karakter)
Aşı, mama ve kilo takibi, hatırlatmalar, mağaza ve AI asistan: dostun için her şey.

## Tam açıklama
DostiGo, evcil hayvanının bakımını tek yerden takip etmeni sağlar.

DOSTLARIN
- Kedi, köpek, kuş, balık, tavşan, hamster ve sürüngenler için profil
- Fotoğraf, cins, yaş ve huy bilgileri

SAĞLIK VE HATIRLATMALAR
- Aşı, ilaç ve veteriner randevusu kayıtları
- Günü gelince bildirimle hatırlatma
- Tahlil, reçete ve aşı kartı fotoğraflarını sakla

BESLENME VE KİLO
- Mama stoğu takibi, bitmeden hatırlatma
- Kilo kaydı ve değişim çizgisi

MAĞAZA
- Dostuna uygun mama, oyuncak ve bakım ürünleri
- Güvenli ödeme

DOSTIGO AI
- Bakım, beslenme ve davranış sorularına genel bilgi veren asistan
- Yanıtlar veteriner muayenesinin yerini tutmaz

Dost bilgilerin, kayıtların ve belgelerin telefonunda saklanır.

## Kategori
Yaşam Tarzı (alternatif: Alışveriş)

## Veri güvenliği formu için özet (gerçek durumuna göre kontrol et)
- Toplanan veriler: e-posta (hesap), ad/telefon/adres (sipariş verirsen), kullanıcı içeriği (AI soruları, yapay zeka sağlayıcısına iletilir)
- Telefonda kalan veriler: dost profilleri, fotoğraflar, belgeler, kayıtlar (sunucuya gönderilmez)
- Paylaşım: ödeme sağlayıcı (iyzico), altyapı (Supabase), yapay zeka sağlayıcı (Anthropic), kargo
- Veriler aktarım sırasında şifreli (HTTPS)
- Kullanıcı hesabını uygulama içinden silebilir: Profil > Hesabımı sil
- Silme talebi için web adresi: gizlilik sayfanın adresi

## Yayın öncesi yapılacaklar
1. play-store/gizlilik-politikasi.html dosyası hazır (veri sorumlusu ve e-posta dolu). İnternette bir adrese yükle (ör. GitHub Pages) ve o adresi Play Console'a yaz.
2. src/config.ts içinde SELLER_ADDRESS, SELLER_TAX ve SELLER_PHONE alanları mağaza açılmadan önce doldurulacak.
3. Ekran görüntüleri: en az 2 telefon ekran görüntüsü (ana sayfa, sağlık, mağaza, AI).
4. 512x512 ikon ve 1024x500 öne çıkan görsel.
