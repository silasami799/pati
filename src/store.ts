import { openShop } from './shop/shopStore';

// "Mağazaya git" düğmeleri bunu çağırır. Uygulama içi mağazayı açar.
// category: hayvan türü (Kedi, Köpek...). Verilirse o tür seçili açılır.
export function openStore(category?: string) {
  openShop(category);
}

// Eski kodla uyum için: hayvan türü -> mağaza kategorisi
export const STORE_PATH_BY_TYPE: Record<string, string> = {
  Kedi: 'Kedi',
  Köpek: 'Köpek',
  Kuş: 'Kuş',
  Balık: 'Balık',
  Tavşan: 'Tavşan',
  Hamster: 'Hamster',
  Sürüngen: 'Sürüngen',
};