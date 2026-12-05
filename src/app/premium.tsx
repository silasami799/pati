import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../AuthProvider';
import { colors } from '../colors';
import Icon, { type IconName } from '../icons';
import { PREMIUM_FREE_SHIPPING, PREMIUM_MONTHLY_PRICE, PREMIUM_YEARLY_PRICE } from '../config';
import { FREE_AI_PER_DAY, FREE_PET_LIMIT, PREMIUM_AI_PER_DAY, usePlan } from '../premium';
import { closeScreen, openScreen } from '../screens';
import { T } from '../ui';

type Perk = {
  icon: IconName;
  title: string;
  text: string;
  bg: string;
  fg: string;
  soon?: boolean;
};

const PERKS: Perk[] = [
  {
    icon: 'cat',
    title: 'Sınırsız dost',
    text: 'Ücretsiz planda ' + FREE_PET_LIMIT + ' dost. Premium ile istediğin kadar.',
    bg: '#FFE4C4',
    fg: '#8A4A1F',
  },
  {
    icon: 'sparkle',
    title: 'Günde ' + PREMIUM_AI_PER_DAY + ' AI sorusu',
    text: 'Ücretsiz planda günde ' + FREE_AI_PER_DAY + ' soru. Bakım ve beslenme sorularını rahatça sor.',
    bg: colors.lilac,
    fg: colors.purple,
  },
  {
    icon: 'box',
    title: 'Ücretsiz kargo',
    text: 'Mağaza siparişlerinde kargo ücreti yok.',
    bg: colors.butter,
    fg: '#6B4E0E',
    soon: !PREMIUM_FREE_SHIPPING,
  },
  {
    icon: 'heart',
    title: 'AI sağlık raporu',
    text: 'Dostunun kayıtlarından özet rapor.',
    bg: colors.mint,
    fg: colors.primaryDark,
    soon: true,
  },
];

function fmt(iso: string) {
  const d = new Date(iso);
  return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
}

export default function Premium() {
  const { user } = useAuth();
  const plan = usePlan();

  const onUpgrade = () => {
    if (!user) {
      openScreen('login');
      return;
    }
    Alert.alert('Çok yakında', 'Premium satın alma hazırlanıyor. Hazır olunca buradan alabileceksin.');
  };

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.pad} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => closeScreen()}>
          <T style={s.back}>← Kapat</T>
        </Pressable>

        <View style={s.hero}>
          <View style={s.glow1} />
          <View style={s.glow2} />
          <View style={s.crownCircle}>
            <Icon name="crown" size={38} color={colors.gold} />
          </View>
          <View style={s.tag}>
            <T style={{ fontSize: 11, fontWeight: '900', color: colors.ink, letterSpacing: 1 }}>PREMIUM</T>
          </View>
          <T style={s.heroTitle}>Dostun için daha fazlası</T>
          <T style={s.heroText}>
            {plan.premium
              ? 'Premium üyesin' + (plan.until ? ' · ' + fmt(plan.until) + ' tarihine kadar' : '')
              : user
              ? 'Şu an Ücretsiz plandasın'
              : 'Giriş yaparak planını görebilirsin'}
          </T>
        </View>

        {PERKS.map((p) => (
          <View key={p.title} style={s.perk}>
            <View style={[s.perkIcon, { backgroundColor: p.bg }]}>
              <Icon name={p.icon} size={24} color={p.fg} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={s.perkHead}>
                <T style={{ fontSize: 16, fontWeight: '900' }}>{p.title}</T>
                {p.soon ? (
                  <View style={s.soon}>
                    <T style={{ fontSize: 10, fontWeight: '900', color: '#8A4A12' }}>YAKINDA</T>
                  </View>
                ) : null}
              </View>
              <T style={s.perkText}>{p.text}</T>
            </View>
          </View>
        ))}

        <View style={s.plans}>
          <View style={s.planCard}>
            <T style={s.planName}>Aylık</T>
            <T style={s.planPrice}>{PREMIUM_MONTHLY_PRICE}</T>
            <T style={s.planSub}>her ay</T>
          </View>
          <View style={[s.planCard, s.planBest]}>
            <View style={s.best}>
              <T style={{ fontSize: 10, fontWeight: '900', color: colors.ink }}>EN AVANTAJLI</T>
            </View>
            <T style={[s.planName, { color: '#FFFFFF' }]}>Yıllık</T>
            <T style={[s.planPrice, { color: colors.gold }]}>{PREMIUM_YEARLY_PRICE}</T>
            <T style={[s.planSub, { color: '#D5E3E1' }]}>ayda yaklaşık 50 ₺ · %37 tasarruf</T>
          </View>
        </View>

        {!plan.premium ? (
          <Pressable style={s.cta} onPress={onUpgrade}>
            <Icon name="crown" size={20} color={colors.ink} />
            <T style={s.ctaText}>{user ? "Premium'a geç" : 'Giriş yap ve başla'}</T>
          </Pressable>
        ) : null}
        <T style={s.note}>"Yakında" yazan özellikler henüz aktif değil.</T>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 18, gap: 14, paddingBottom: 32 },
  back: { fontSize: 15, fontWeight: '800', color: colors.primary },
  hero: {
    backgroundColor: colors.ink,
    borderRadius: 32,
    padding: 26,
    alignItems: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  glow1: {
    position: 'absolute',
    right: -50,
    top: -60,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(245,194,91,0.22)',
  },
  glow2: {
    position: 'absolute',
    left: -40,
    bottom: -70,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(143,194,187,0.18)',
  },
  crownCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(245,194,91,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: { backgroundColor: colors.gold, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  heroTitle: { fontSize: 26, fontWeight: '900', color: '#FFFFFF', textAlign: 'center', lineHeight: 30 },
  heroText: { fontSize: 14, color: '#D5E3E1', textAlign: 'center' },
  perk: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  perkIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  perkHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  perkText: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  soon: { backgroundColor: '#FFE9C7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  plans: { flexDirection: 'row', gap: 10, marginTop: 4 },
  planCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  planBest: { backgroundColor: colors.ink, borderColor: colors.gold },
  best: {
    position: 'absolute',
    top: -10,
    backgroundColor: colors.gold,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 9,
  },
  planName: { fontSize: 15, fontWeight: '800' },
  planPrice: { fontSize: 20, fontWeight: '900', color: colors.primary },
  planSub: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  cta: {
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  ctaText: { fontSize: 17, fontWeight: '900', color: colors.ink },
  note: { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
});
