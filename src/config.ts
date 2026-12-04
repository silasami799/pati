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
// supabase/functions/create-payment/index.ts içindeki değerlerle AYNI olmalı.
export const SHIPPING_FEE = 49.9;
export const FREE_SHIPPING_OVER = 500;