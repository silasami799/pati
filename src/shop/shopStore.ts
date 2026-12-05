import * as SQLite from 'expo-sqlite';
import { useSyncExternalStore } from 'react';
import type { Product } from './products';

// Favoriler, sepet, adres ve sipariş numaraları telefonda saklanır (uygulama kapansa da kalır)
const db = SQLite.openDatabaseSync('shop.db');
db.execSync('CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);');

function load<T>(key: string, fallback: T): T {
  try {
    const row = db.getFirstSync<{ value: string }>('SELECT value FROM kv WHERE key = ?', [key]);
    return row ? (JSON.parse(row.value) as T) : fallback;
  } catch (e) {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    db.runSync('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', [key, JSON.stringify(value)]);
  } catch (e) {
    // kaydedilemezse sessizce geç
  }
}

export type CartLine = { product: Product; qty: number };

export type Address = {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  district: string;
  line: string;
};

export const EMPTY_ADDRESS: Address = {
  fullName: '', phone: '', email: '', city: '', district: '', line: '',
};

type State = {
  open: boolean;
  category: string | null;
  favorites: string[];
  cart: CartLine[];
  address: Address;
  orderIds: string[];
};

let state: State = {
  open: false,
  category: null,
  favorites: load<string[]>('favorites', []),
  cart: load<CartLine[]>('cart', []),
  address: load<Address>('address', EMPTY_ADDRESS),
  orderIds: load<string[]>('orderIds', []),
};

const listeners = new Set<() => void>();

function setState(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useShop(): State {
  return useSyncExternalStore(subscribe, () => state);
}

export function openShop(category?: string) {
  setState({ open: true, category: category ?? null });
}

export function closeShop() {
  setState({ open: false });
}

export function toggleFavorite(id: string) {
  const favorites = state.favorites.includes(id)
    ? state.favorites.filter((f) => f !== id)
    : [...state.favorites, id];
  save('favorites', favorites);
  setState({ favorites });
}

export function addToCart(product: Product) {
  const exists = state.cart.find((l) => l.product.id === product.id);
  const cart = exists
    ? state.cart.map((l) => (l.product.id === product.id ? { ...l, qty: l.qty + 1 } : l))
    : [...state.cart, { product, qty: 1 }];
  save('cart', cart);
  setState({ cart });
}

export function changeQty(id: string, delta: number) {
  const cart = state.cart
    .map((l) => (l.product.id === id ? { ...l, qty: l.qty + delta } : l))
    .filter((l) => l.qty > 0);
  save('cart', cart);
  setState({ cart });
}

export function clearCart() {
  save('cart', []);
  setState({ cart: [] });
}

export function saveAddress(address: Address) {
  save('address', address);
  setState({ address });
}

// Verilen siparişin numarasını telefona kaydeder ("Siparişlerim" ekranı bununla çalışır)
export function rememberOrder(id: string) {
  if (state.orderIds.includes(id)) return;
  const orderIds = [id, ...state.orderIds].slice(0, 50);
  save('orderIds', orderIds);
  setState({ orderIds });
}