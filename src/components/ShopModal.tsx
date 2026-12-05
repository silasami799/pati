import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius } from '../colors';
import { STORE_NAME } from '../config';
import { IS_DEMO, PET_TYPES, Product, formatPrice, getProducts } from '../shop/products';
import { addToCart, closeShop, toggleFavorite, useShop } from '../shop/shopStore';
import { useStoreAccess } from '../shop/access';
import ShopCart from './ShopCart';
import ShopCheckout from './ShopCheckout';
import ShopOrders from './ShopOrders';
import ShopProduct from './ShopProduct';

type ViewName = 'shop' | 'product' | 'cart' | 'checkout' | 'done' | 'orders';

const TITLES: Record<ViewName, string> = {
  shop: STORE_NAME,
  product: 'Ürün',
  cart: 'Sepetim',
  checkout: 'Ödeme',
  done: 'Sipariş',
  orders: 'Siparişlerim',
};

export default function ShopModal() {
  const shop = useShop();
  const storeAccess = useStoreAccess();
  const [view, setView] = useState<ViewName>('shop');
  const [selected, setSelected] = useState<Product | null>(null);
  const [doneKind, setDoneKind] = useState<'demo' | 'paid'>('demo');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('Tümü');
  const [onlyFav, setOnlyFav] = useState(false);
  const [added, setAdded] = useState<string | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    setError(false);
    try {
      setProducts(await getProducts());
    } catch (e) {
      setError(true);
    }
    setLoading(false);
  };

  // Mağaza her açıldığında başa dön
  useEffect(() => {
    if (!shop.open) return;
    setView('shop');
    setFilter(shop.category ?? 'Tümü');
    setOnlyFav(false);
    if (storeAccess && products.length === 0) loadProducts();
  }, [shop.open, storeAccess]);

  const cartCount = shop.cart.reduce((n, l) => n + l.qty, 0);

  const visible = products.filter(
    (p) =>
      (filter === 'Tümü' || p.category === filter) &&
      (!onlyFav || shop.favorites.includes(p.id))
  );

  const goBack = () => {
    if (view === 'shop' || view === 'done') closeShop();
    else if (view === 'product' || view === 'cart' || view === 'orders') setView('shop');
    else if (view === 'checkout') setView('cart');
  };

  const backLabel = view === 'shop' || view === 'done' ? '✕ Kapat' : '← Geri';

  const onQuickAdd = (p: Product) => {
    addToCart(p);
    setAdded(p.id);
    setTimeout(() => setAdded((cur) => (cur === p.id ? null : cur)), 1200);
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const fav = shop.favorites.includes(item.id);
    return (
      <Pressable
        style={s.card}
        onPress={() => {
          setSelected(item);
          setView('product');
        }}
      >
        <View style={s.imageBox}>
          {item.image ? (
            <Image source={{ uri: item.image }} style={s.image} contentFit="cover" />
          ) : (
            <Text style={s.emoji}>{item.emoji}</Text>
          )}
          <Pressable style={s.heart} onPress={() => toggleFavorite(item.id)} hitSlop={8}>
            <Text style={s.heartText}>{fav ? '❤️' : '🤍'}</Text>
          </Pressable>
        </View>
        <Text style={s.cardTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={s.price}>{formatPrice(item.price, item.currency)}</Text>
        <Pressable
          style={[s.addBtn, added === item.id && s.addBtnDone]}
          onPress={() => onQuickAdd(item)}
        >
          <Text style={s.addText}>{added === item.id ? '✓ Eklendi' : 'Sepete ekle'}</Text>
        </Pressable>
      </Pressable>
    );
  };

  const shopView = (
    <>
      <View style={s.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chipRow}>
          {['Tümü', ...PET_TYPES].map((c) => (
            <Pressable key={c} onPress={() => setFilter(c)} style={[s.chip, filter === c && s.chipOn]}>
              <Text style={filter === c ? s.chipTextOn : s.chipText}>{c}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={s.chipRow}>
          <Pressable onPress={() => setOnlyFav(!onlyFav)} style={[s.chip, onlyFav && s.chipOn]}>
            <Text style={onlyFav ? s.chipTextOn : s.chipText}>{onlyFav ? '❤️ Favoriler' : '🤍 Favoriler'}</Text>
          </Pressable>
          <Pressable onPress={() => setView('orders')} style={s.chip}>
            <Text style={s.chipText}>📦 Siparişlerim</Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : error ? (
        <View style={s.center}>
          <Text style={s.emptyText}>Ürünler yüklenemedi.</Text>
          <Pressable style={s.outlineBtn} onPress={loadProducts}>
            <Text style={s.outlineText}>Tekrar dene</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={s.columns}
          contentContainerStyle={s.list}
          renderItem={renderProduct}
          ListEmptyComponent={
            <Text style={s.emptyText}>
              {onlyFav ? 'Henüz favorin yok.' : 'Bu kategoride ürün yok.'}
            </Text>
          }
        />
      )}
    </>
  );

  const doneView = (
    <View style={s.center}>
      <Text style={s.bigEmoji}>🎉</Text>
      <Text style={s.doneTitle}>
        {doneKind === 'demo' ? 'Demo siparişin hazır' : 'Siparişin alındı'}
      </Text>
      <Text style={s.doneText}>
        {doneKind === 'demo'
          ? 'Gerçek ödeme bağlanınca burada siparişin onaylanacak.'
          : 'Ödemen onaylandı. Siparişin hazırlanıp kargoya verilecek.'}
      </Text>
      {doneKind === 'paid' ? (
        <Pressable style={s.outlineBtn} onPress={() => setView('orders')}>
          <Text style={s.outlineText}>Siparişlerime git</Text>
        </Pressable>
      ) : null}
      <Pressable style={s.outlineBtn} onPress={() => setView('shop')}>
        <Text style={s.outlineText}>Alışverişe devam et</Text>
      </Pressable>
    </View>
  );

  return (
    <Modal visible={shop.open} animationType="slide" onRequestClose={goBack}>
      <SafeAreaView style={s.container}>
        <View style={s.header}>
          <Pressable onPress={goBack} hitSlop={8}>
            <Text style={s.back}>{backLabel}</Text>
          </Pressable>
          <Text style={s.headerTitle}>{TITLES[view]}</Text>
          <Pressable onPress={() => setView('cart')} style={s.cartBtn}>
            <Text style={s.cartIcon}>🛒</Text>
            {cartCount > 0 ? (
              <View style={s.badge}>
                <Text style={s.badgeText}>{cartCount}</Text>
              </View>
            ) : null}
          </Pressable>
        </View>
        {!storeAccess ? (
          <View style={s.center}>
            <Text style={s.bigEmoji}>🛍️</Text>
            <Text style={s.doneTitle}>Mağaza çok yakında</Text>
            <Text style={s.doneText}>
              Dostuna uygun mama, oyuncak ve bakım ürünleri için mağazamızı hazırlıyoruz. Açıldığında buradan alışveriş yapabileceksin.
            </Text>
            <Pressable style={s.outlineBtn} onPress={closeShop}>
              <Text style={s.outlineText}>Tamam</Text>
            </Pressable>
          </View>
        ) : null}
        {storeAccess && IS_DEMO ? <Text style={s.demo}>Demo mod: örnek ürünler, gerçek ödeme alınmaz</Text> : null}

        {storeAccess && view === 'shop' && shopView}
        {storeAccess && view === 'product' && selected ? (
          <ShopProduct product={selected} onOpenCart={() => setView('cart')} />
        ) : null}
        {storeAccess && view === 'cart' && (
          <ShopCart onCheckout={() => setView('checkout')} onBrowse={() => setView('shop')} />
        )}
        {storeAccess && view === 'checkout' && (
          <ShopCheckout
            onDone={(kind) => {
              setDoneKind(kind);
              setView('done');
            }}
          />
        )}
        {storeAccess && view === 'orders' && <ShopOrders onBrowse={() => setView('shop')} />}
        {storeAccess && view === 'done' && doneView}
      </SafeAreaView>
    </Modal>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  back: { color: colors.primary, fontSize: 16, fontWeight: '600', minWidth: 70 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: colors.primary },
  cartBtn: { padding: 4, minWidth: 70, alignItems: 'flex-end' },
  cartIcon: { fontSize: 26 },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  demo: { textAlign: 'center', color: colors.textMuted, fontSize: 12, marginBottom: 4 },
  filters: { paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    alignSelf: 'flex-start',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text },
  chipTextOn: { color: colors.onPrimary },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  columns: { justifyContent: 'space-between' },
  card: {
    width: '48.5%',
    padding: 10,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    gap: 6,
  },
  imageBox: {
    height: 120,
    borderRadius: radius.m,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  emoji: { fontSize: 48 },
  heart: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartText: { fontSize: 16 },
  cardTitle: { fontSize: 14, fontWeight: '600', color: colors.text, minHeight: 36 },
  price: { fontSize: 16, fontWeight: '800', color: colors.primary },
  addBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 9,
    borderRadius: radius.m,
    alignItems: 'center',
  },
  addBtnDone: { backgroundColor: colors.accent },
  addText: { color: colors.onPrimary, fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  bigEmoji: { fontSize: 60 },
  emptyText: { textAlign: 'center', color: colors.textMuted, marginTop: 24 },
  outlineBtn: {
    marginTop: 6,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  outlineText: { color: colors.primary, fontWeight: '600' },
  doneTitle: { fontSize: 20, fontWeight: '800', color: colors.primary, textAlign: 'center' },
  doneText: { color: colors.textMuted, textAlign: 'center' },
});