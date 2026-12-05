import { Image } from 'expo-image';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../colors';
import { FREE_SHIPPING_OVER, PREMIUM_FREE_SHIPPING } from '../config';
import { usePlan } from '../premium';
import { calcTotals, formatPrice } from '../shop/products';
import { changeQty, clearCart, useShop } from '../shop/shopStore';

// Ara toplam, kargo ve genel toplam kutusu (sepet ve ödeme ekranında ortak)
export function Totals() {
  const shop = useShop();
  const plan = usePlan();
  const premiumShip = PREMIUM_FREE_SHIPPING && plan.premium;
  const t = calcTotals(shop.cart.map((l) => ({ price: l.product.price, qty: l.qty })), premiumShip);
  return (
    <View style={s.totals}>
      <View style={s.totalRow}>
        <Text style={s.label}>Ürünler</Text>
        <Text style={s.value}>{formatPrice(t.subtotal)}</Text>
      </View>
      <View style={s.totalRow}>
        <Text style={s.label}>Kargo</Text>
        <Text style={s.value}>{t.shipping === 0 ? (premiumShip ? 'Ücretsiz (Premium)' : 'Ücretsiz') : formatPrice(t.shipping)}</Text>
      </View>
      {t.shipping > 0 ? (
        <Text style={s.freeHint}>{formatPrice(FREE_SHIPPING_OVER)} üzeri siparişlerde kargo ücretsiz</Text>
      ) : null}
      <View style={[s.totalRow, s.grand]}>
        <Text style={s.grandLabel}>Toplam</Text>
        <Text style={s.grandValue}>{formatPrice(t.total)}</Text>
      </View>
    </View>
  );
}

export default function ShopCart({
  onCheckout,
  onBrowse,
}: {
  onCheckout: () => void;
  onBrowse: () => void;
}) {
  const shop = useShop();

  if (shop.cart.length === 0) {
    return (
      <View style={s.center}>
        <Text style={s.bigEmoji}>🛒</Text>
        <Text style={s.emptyText}>Sepetin boş.</Text>
        <Pressable style={s.outlineBtn} onPress={onBrowse}>
          <Text style={s.outlineText}>Alışverişe başla</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={shop.cart}
        keyExtractor={(l) => l.product.id}
        contentContainerStyle={s.list}
        renderItem={({ item: l }) => (
          <View style={s.row}>
            <View style={s.thumb}>
              {l.product.image ? (
                <Image source={{ uri: l.product.image }} style={s.img} contentFit="cover" />
              ) : (
                <Text style={s.thumbEmoji}>{l.product.emoji}</Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.title} numberOfLines={2}>{l.product.title}</Text>
              <Text style={s.price}>{formatPrice(l.product.price * l.qty, l.product.currency)}</Text>
            </View>
            <View style={s.qtyBox}>
              <Pressable style={s.qtyBtn} onPress={() => changeQty(l.product.id, -1)}>
                <Text style={s.qtyText}>−</Text>
              </Pressable>
              <Text style={s.qtyNum}>{l.qty}</Text>
              <Pressable style={s.qtyBtn} onPress={() => changeQty(l.product.id, 1)}>
                <Text style={s.qtyText}>+</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListFooterComponent={
          <Pressable onPress={clearCart}>
            <Text style={s.clear}>Sepeti temizle</Text>
          </Pressable>
        }
      />
      <View style={s.bottom}>
        <Totals />
        <Pressable style={s.payBtn} onPress={onCheckout}>
          <Text style={s.payText}>Siparişi tamamla</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  bigEmoji: { fontSize: 60 },
  emptyText: { color: colors.textMuted },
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: radius.m,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  img: { width: '100%', height: '100%' },
  thumbEmoji: { fontSize: 30 },
  title: { fontSize: 14, fontWeight: '600', color: colors.text },
  price: { fontSize: 15, fontWeight: '800', color: colors.primary, marginTop: 2 },
  qtyBox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { color: colors.primary, fontSize: 18, fontWeight: '700' },
  qtyNum: { minWidth: 18, textAlign: 'center', fontWeight: '700', color: colors.text },
  clear: { textAlign: 'center', color: colors.danger, fontSize: 13, padding: 8 },
  bottom: {
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  payBtn: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: radius.m,
    alignItems: 'center',
  },
  payText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  totals: { gap: 6 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: colors.textMuted },
  value: { color: colors.text, fontWeight: '600' },
  freeHint: { color: colors.textMuted, fontSize: 12 },
  grand: { marginTop: 4, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
  grandLabel: { fontSize: 16, fontWeight: '700', color: colors.text },
  grandValue: { fontSize: 20, fontWeight: '800', color: colors.primary },
});
