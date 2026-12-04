import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../colors';
import { openShop, useShop } from '../shop/shopStore';
import ShopModal from './ShopModal';

export default function StoreBubble() {
  const shop = useShop();
  const pulse = useRef(new Animated.Value(1)).current;
  const cartCount = shop.cart.reduce((n, l) => n + l.qty, 0);

  // Balon yavaşça büyüyüp küçülür
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  return (
    <>
      <Animated.View style={[s.bubbleWrap, { transform: [{ scale: pulse }] }]}>
        <Pressable style={s.bubble} onPress={() => openShop()}>
          <Text style={s.bubbleIcon}>🛒</Text>
          {cartCount > 0 ? (
            <View style={s.badge}>
              <Text style={s.badgeText}>{cartCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </Animated.View>
      <ShopModal />
    </>
  );
}

const s = StyleSheet.create({
  bubbleWrap: { position: 'absolute', right: 16, bottom: 24 },
  bubble: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  bubbleIcon: { fontSize: 28 },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
