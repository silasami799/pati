import { Share } from 'react-native';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config';
import { getCareItems, getDocs, getFood, getPets, getWeights } from './db';

// Hesabı sunucudan siler. Başarılıysa true döner.
export async function deleteAccountOnServer(accessToken: string): Promise<boolean> {
  try {
    const res = await fetch(SUPABASE_URL + '/functions/v1/delete-account', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + accessToken,
      },
      body: '{}',
    });
    if (!res.ok) console.log('DostiGo hesap silme hatasi:', res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.log('DostiGo hesap silme hatasi:', String(e));
    return false;
  }
}

// Telefondaki verileri metin olarak paylaşır (fotoğraflar ve belge görselleri hariç).
export async function exportMyData() {
  const pets = getPets().map((p) => ({
    ad: p.name,
    tur: p.type,
    cins: p.breed,
    cinsiyet: p.gender,
    dogumTarihi: p.birthDate,
    huy: p.traits,
    ekBilgi: p.extras,
    kayitlar: getCareItems(p.id).map((c) => ({
      tur: c.kind,
      baslik: c.title,
      tarih: c.dueDate,
      yapildi: !!c.done,
    })),
    mama: getFood(p.id),
    kilolar: getWeights(p.id).map((w) => ({ kg: w.kg, tarih: w.date })),
    belgeler: getDocs(p.id).map((d) => ({ baslik: d.title, kategori: d.category, tarih: d.date })),
  }));
  await Share.share({ title: 'DostiGo verilerim', message: JSON.stringify({ dostlar: pets }, null, 2) });
}
