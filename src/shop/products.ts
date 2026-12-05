import {
  FREE_SHIPPING_OVER, SHIPPING_FEE, SUPABASE_ANON_KEY, SUPABASE_HEADERS, SUPABASE_URL,
} from '../config';

export type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  image: string | null; // ürün foto adresi (yoksa emoji gösterilir)
  emoji: string;
  category: string; // hayvan türü: Kedi, Köpek...
};

export const PET_TYPES = ['Kedi', 'Köpek', 'Kuş', 'Balık', 'Tavşan', 'Hamster', 'Sürüngen'];

// Supabase bilgileri yoksa demo modu
export const IS_DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;

const DEMO: Product[] = [
  { id: 'd1', title: '(Demo) Kedi Maması 2 kg', description: 'Demo ürün.', price: 389.9, currency: 'TRY', image: null, emoji: '🍗', category: 'Kedi' },
  { id: 'd2', title: '(Demo) Köpek Maması 5 kg', description: 'Demo ürün.', price: 749.0, currency: 'TRY', image: null, emoji: '🍖', category: 'Köpek' },
  { id: 'd3', title: '(Demo) Tavşan Yonca Otu 1 kg', description: 'Demo ürün.', price: 119.9, currency: 'TRY', image: null, emoji: '🌿', category: 'Tavşan' },
  { id: 'd4', title: '(Demo) Hamster Çarkı', description: 'Demo ürün.', price: 99.9, currency: 'TRY', image: null, emoji: '🎡', category: 'Hamster' },
];

// Supabase varsa oradan, yoksa demo ürünlerden gelir
export async function getProducts(): Promise<Product[]> {
  if (IS_DEMO) return DEMO;
  const url =
    SUPABASE_URL +
    '/rest/v1/products?select=id,title,description,price,currency,image_url,emoji,category' +
    '&active=eq.true&order=created_at.desc';

  // Hata olursa sebebi terminale yazılır (anahtar yazılmaz)
  console.log('DostiGo istek adresi:', url);
  let res: Response;
  try {
    res = await fetch(url, { headers: SUPABASE_HEADERS });
  } catch (e) {
    console.log('DostiGo baglanti hatasi:', String(e));
    throw e;
  }
  if (!res.ok) {
    console.log('DostiGo sunucu hatasi:', res.status, await res.text());
    throw new Error('HTTP ' + res.status);
  }

  const rows = (await res.json()) as any[];
  console.log('DostiGo gelen urun sayisi:', rows.length);
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description ?? '',
    price: Number(r.price),
    currency: r.currency ?? 'TRY',
    image: r.image_url ?? null,
    emoji: r.emoji ?? '🐾',
    category: r.category,
  }));
}

export function formatPrice(price: number, currency = 'TRY') {
  const text = price.toFixed(2).replace('.', ',');
  return currency === 'TRY' ? text + ' ₺' : text + ' ' + currency;
}

export function calcTotals(lines: { price: number; qty: number }[], freeShipping = false) {
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const shipping = freeShipping || subtotal === 0 || subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
}