import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../colors';
import Icon, { type IconName } from '../icons';
import { openShop, useShop } from '../shop/shopStore';
import { T } from '../ui';

const ITEMS: { name: string; path: string; label: string; icon: IconName }[] = [
  { name: 'index', path: '/', label: 'Ana sayfa', icon: 'home' },
  { name: 'health', path: '/health', label: 'Sağlık', icon: 'heart' },
  { name: 'shop', path: '/shop', label: 'Mağaza', icon: 'bag' },
  { name: 'ai', path: '/ai', label: 'AI', icon: 'sparkle' },
  { name: 'profile', path: '/profile', label: 'Profil', icon: 'user' },
];

export default function DostiTabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const shop = useShop();
  const cartCount = shop.cart.reduce((n, l) => n + l.qty, 0);

  return (
    <View style={[s.outer, { paddingBottom: insets.bottom > 0 ? insets.bottom : 18 }]}>
      <View style={s.nav}>
        {ITEMS.map((it) => {
          const active = it.path === pathname;
          const color = active ? colors.primaryDark : '#5E5853';
          return (
            <Pressable
              key={it.name}
              style={[s.item, active && s.itemActive]}
              accessibilityRole="button"
              accessibilityLabel={it.label}
              onPress={() => {
                if (it.name === 'shop') openShop();
                else router.navigate(it.path as never);
              }}
            >
              <Icon name={it.icon} size={22} color={color} />
              <T style={{ fontSize: 11, fontWeight: active ? '800' : '700', color }}>{it.label}</T>
              {it.name === 'shop' && cartCount > 0 ? (
                <View style={s.badge}>
                  <T style={s.badgeText}>{cartCount}</T>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  outer: { paddingHorizontal: 18, paddingTop: 6, backgroundColor: colors.background },
  nav: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 8,
    shadowColor: '#2B2A28',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 8,
    borderRadius: 18,
  },
  itemActive: { backgroundColor: colors.mint },
  badge: {
    position: 'absolute',
    top: 4,
    right: 14,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
});
