export const STORE_NAME = 'DostiGo Store';
export const STORE_TAGLINE = 'Mama, oyuncak ve bakım ürünleri';

// Supabase bilgileri .env dosyasından gelir (isimler EXPO_PUBLIC_ ile başlamalı).
// Değiştirdikten sonra uygulamayı "npx expo start -c" ile yeniden başlat.
export const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/$/, '');
export const SUPABASE_ANON_KEY = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

// Supabase'e giderken kullanılan başlıklar (eski anon anahtarı da yeni publishable anahtar da çalışır)
export const SUPABASE_HEADERS: Record<string, string> = SUPABASE_ANON_KEY
  ? {
      apikey: SUPABASE_ANON_KEY,
      ...(SUPABASE_ANON_KEY.startsWith('eyJ') ? { Authorization: 'Bearer ' + SUPABASE_ANON_KEY } : {}),
    }
  : {};

// Kargo: bu tutarın altındaki siparişlerde kargo ücreti eklenir.
// Supabase'deki create-payment fonksiyonundaki değerlerle AYNI olmalı.
export const SHIPPING_FEE = 49.9;
export const FREE_SHIPPING_OVER = 500;

// SATICI BİLGİLERİ: sözleşme metinlerinde görünür.
// Canlıya çıkmadan önce MUTLAKA gerçek bilgilerinle doldur.
export const SELLER_NAME = 'Sıla Sami';
export const SELLER_ADDRESS = 'SATICI ADRESİ';
export const SELLER_TAX = 'VERGİ DAİRESİ / VERGİ NO';
export const SELLER_EMAIL = 'sila.sami@outlook.com';
export const SELLER_PHONE = '0 (xxx) xxx xx xx';

// MAĞAZA GÖRÜNÜRLÜĞÜ: false iken mağazayı sadece OWNER_EMAILS listesindeki hesaplar görür,
// diğer kullanıcılar "Mağaza yakında" yazısını görür. Mağazayı açarken true yap.
export const STORE_PUBLIC = false;
export const OWNER_EMAILS = ['sila.sami@outlook.com'];

// Premium üyelere ücretsiz kargo: create-payment fonksiyonu da güncellendikten sonra true yap
// (supabase/PREMIUM-KARGO.md dosyasındaki adımlar).
export const PREMIUM_FREE_SHIPPING = false;

// Premium fiyatları (ekranlarda gösterim; gerçek satış Google Play Console'daki fiyattır)
export const PREMIUM_MONTHLY_PRICE = '79,99 ₺';
export const PREMIUM_YEARLY_PRICE = '599,99 ₺';
