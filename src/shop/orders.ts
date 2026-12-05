import { SUPABASE_HEADERS, SUPABASE_URL } from '../config';
import { IS_DEMO } from './products';

export type OrderItem = { title: string; unit_price: number; qty: number };

export type Order = {
  id: string;
  status: string; // paid | shipped | delivered | cancelled
  total: number;
  shipping_fee: number;
  created_at: string;
  tracking_no: string | null;
  order_items: OrderItem[];
};

// Telefonda saklanan sipariş numaralarının güncel durumunu sunucudan alır
export async function fetchOrders(ids: string[]): Promise<Order[]> {
  if (IS_DEMO || ids.length === 0) return [];
  const res = await fetch(SUPABASE_URL + '/functions/v1/my-orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...SUPABASE_HEADERS },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = (await res.json()) as { orders?: Order[] };
  return (data.orders ?? []).map((o) => ({
    ...o,
    total: Number(o.total),
    shipping_fee: Number(o.shipping_fee),
    order_items: (o.order_items ?? []).map((i) => ({ ...i, unit_price: Number(i.unit_price) })),
  }));
}