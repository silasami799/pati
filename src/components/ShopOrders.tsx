import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../colors';
import { SELLER_EMAIL } from '../config';
import { Order, fetchOrders } from '../shop/orders';
import { formatPrice } from '../shop/products';
import { useShop } from '../shop/shopStore';

const STATUS: Record<string, { label: string; color: string }> = {
  paid: { label: 'Ödendi • Hazırlanıyor', color: colors.primary },
  shipped: { label: 'Kargoya verildi', color: colors.accent },
  delivered: { label: 'Teslim edildi', color: colors.primary },
  cancelled: { label: 'İptal edildi', color: colors.danger },
};

function pad(n: number) {
  return n < 10 ? '0' + n : String(n);
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() +
    ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}

export default function ShopOrders({ onBrowse }: { onBrowse: () => void }) {
  const shop = useShop();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(false);
    try {
      setOrders(await fetchOrders(shop.orderIds));
    } catch (e) {
      setError(true);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />;
  }

  if (error) {
    return (
      <View style={s.center}>
        <Text style={s.emptyText}>Siparişler yüklenemedi.</Text>
        <Pressable style={s.outlineBtn} onPress={() => load()}>
          <Text style={s.outlineText}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={s.center}>
        <Text style={s.bigEmoji}>📦</Text>
        <Text style={s.emptyText}>Henüz siparişin yok.</Text>
        <Pressable style={s.outlineBtn} onPress={onBrowse}>
          <Text style={s.outlineText}>Alışverişe başla</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => o.id}
      contentContainerStyle={s.list}
      refreshing={refreshing}
      onRefresh={() => load(true)}
      renderItem={({ item: o }) => {
        const st = STATUS[o.status] ?? { label: o.status, color: colors.textMuted };
        return (
          <View style={s.card}>
            <View style={s.head}>
              <Text style={s.date}>{formatDateTime(o.created_at)}</Text>
              <Text style={[s.status, { color: st.color }]}>{st.label}</Text>
            </View>
            {o.order_items.map((i, idx) => (
              <Text key={idx} style={s.line} numberOfLines={2}>
                {i.qty} × {i.title}
              </Text>
            ))}
            {o.tracking_no ? (
              <Text style={s.tracking} selectable>
                Kargo takip no: {o.tracking_no}
              </Text>
            ) : null}
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Toplam</Text>
              <Text style={s.totalValue}>{formatPrice(o.total)}</Text>
            </View>
          </View>
        );
      }}
      ListFooterComponent={
        <Text style={s.hint}>
          İade, cayma ve sipariş soruların için: {SELLER_EMAIL}. Yenilemek için listeyi aşağı çek.
        </Text>
      }
    />
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  bigEmoji: { fontSize: 60 },
  emptyText: { color: colors.textMuted, textAlign: 'center' },
  outlineBtn: {
    marginTop: 6,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  outlineText: { color: colors.primary, fontWeight: '600' },
  list: { padding: 16 },
  card: {
    gap: 6,
    padding: 14,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { color: colors.textMuted, fontSize: 13 },
  status: { fontWeight: '700', fontSize: 13 },
  line: { color: colors.text },
  tracking: { color: colors.primary, fontWeight: '600', marginTop: 2 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: { color: colors.textMuted },
  totalValue: { fontWeight: '800', color: colors.primary, fontSize: 16 },
  hint: { textAlign: 'center', color: colors.textMuted, fontSize: 12, marginTop: 8, marginBottom: 24 },
});