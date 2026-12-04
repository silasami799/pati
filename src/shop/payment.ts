import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { SUPABASE_HEADERS, SUPABASE_URL } from '../config';
import { IS_DEMO } from './products';
import type { Address } from './shopStore';

export type OrderInput = {
  // Fiyat göndermiyoruz: sunucu fiyatı kendi veritabanından bulur (güvenlik)
  items: { id: string; qty: number }[];
  address: Address;
};

export type PayResult = {
  status: 'demo' | 'paid' | 'failed' | 'cancelled' | 'error';
  orderId?: string;
};

// Akış: sunucu siparişi kaydeder ve iyzico ödeme sayfası adresi verir,
// uygulama o sayfayı açar, ödeme bitince sunucu bizi uygulamaya geri yönlendirir.
export async function startPayment(order: OrderInput): Promise<PayResult> {
  if (IS_DEMO) return { status: 'demo' };
  try {
    const returnUrl = Linking.createURL('payment-result');
    const res = await fetch(SUPABASE_URL + '/functions/v1/create-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...SUPABASE_HEADERS },
      body: JSON.stringify({ ...order, returnUrl }),
    });
    if (!res.ok) {
      console.log('DostiGo odeme sunucu hatasi:', res.status, await res.text());
      throw new Error('HTTP ' + res.status);
    }
    const data = (await res.json()) as { paymentUrl?: string; orderId?: string };
    if (!data.paymentUrl) throw new Error('paymentUrl yok');

    const result = await WebBrowser.openAuthSessionAsync(data.paymentUrl, returnUrl);
    if (result.type === 'success') {
      const ok = /[?&]status=success/.test(result.url);
      return { status: ok ? 'paid' : 'failed', orderId: data.orderId };
    }
    return { status: 'cancelled', orderId: data.orderId };
  } catch (e) {
    console.log('DostiGo odeme hatasi:', String(e));
    return { status: 'error' };
  }
}