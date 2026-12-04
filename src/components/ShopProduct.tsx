import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../colors';
import { Product, formatPrice } from '../shop/products';
import { addToCart, toggleFavorite, useShop } from '../shop/shopStore';

export default function ShopProduct({
  product,
  onOpenCart,
}: {
  product: Product;
  onOpenCart: () => void;
}) {
  const shop = useShop();
  const fav = shop.favorites.includes(product.id);
  const inCart = shop.cart.find((l) => l.product.id === product.id)?.qty ?? 0;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.imageBox}>
          {product.image ? (
            <Image source={{ uri: product.image }} style={s.image} contentFit="cover" />
          ) : (
            <Text style={s.emoji}>{product.emoji}</Text>
          )}
          <Pressable style={s.heart} onPress={() => toggleFavorite(product.id)} hitSlop={8}>
            <Text style={s.heartText}>{fav ? '❤️' : '🤍'}</Text>
          </Pressable>
        </View>
        <Text style={s.category}>{product.category}</Text>
        <Text style={s.title}>{product.title}</Text>
        <Text style={s.price}>{formatPrice(product.price, product.currency)}</Text>
        <Text style={s.desc}>{product.description}</Text>
      </ScrollView>

      <View style={s.bar}>
        <Pressable style={s.addBtn} onPress={() => addToCart(product)}>
          <Text style={s.addText}>{inCart > 0 ? 'Bir tane daha ekle' : 'Sepete ekle'}</Text>
        </Pressable>
        {inCart > 0 ? (
          <Pressable onPress={onOpenCart}>
            <Text style={s.toCart}>Sepette {inCart} adet var • Sepete git →</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  content: { padding: 16, gap: 8 },
  imageBox: {
    height: 260,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 8,
  },
  image: { width: '100%', height: '100%' },
  emoji: { fontSize: 110 },
  heart: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartText: { fontSize: 22 },
  category: { color: colors.textMuted, fontSize: 13 },
  title: { fontSize: 22, fontWeight: '800', color: colors.primary },
  price: { fontSize: 24, fontWeight: '800', color: colors.accent },
  desc: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 4 },
  bar: {
    padding: 16,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  addBtn: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: radius.m,
    alignItems: 'center',
  },
  addText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
  toCart: { textAlign: 'center', color: colors.primary, fontWeight: '600' },
});
