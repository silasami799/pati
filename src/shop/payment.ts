import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { SUPABASE_HEADERS, SUPABASE_URL } from '../config';
import { LEGAL_VERSION } from '../legal';
import { supabase } from '../supabase';
import { IS_DEMO } from './products';
import { rememberOrder, type Address } from './shopStore';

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
    // Giriş yapmış kullanıcının anahtarını da gönder: sunucu Premium üyeliği buradan doğrular
    const { data: sess } = await supabase.auth.getSession();
    const userToken = sess.session ? sess.session.access_token : null;
    const res = await fetch(SUPABASE_URL + '/functions/v1/create-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...SUPABASE_HEADERS,
        ...(userToken ? { Authorization: 'Bearer ' + userToken, 'x-user-token': userToken } : {}),
      },
      body: JSON.stringify({
        ...order,
        returnUrl,
        termsAccepted: true, // ödeme ekranında onay kutusu işaretlenmeden buraya gelinmez
        termsVersion: LEGAL_VERSION,
      }),
    });
    if (!res.ok) {
      console.log('DostiGo odeme sunucu hatasi:', res.status, await res.text());
      throw new Error('HTTP ' + res.status);
    }
    const data = (await res.json()) as { paymentUrl?: string; orderId?: string };
    if (!data.paymentUrl || !data.orderId) throw new Error('paymentUrl yok');

    // Ödeme sayfası açılmadan numarayı kaydet: tarayıcı kapansa bile sipariş "Siparişlerim"de görünür
    rememberOrder(data.orderId);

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