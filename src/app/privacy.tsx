import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../colors';
import { SELLER_EMAIL, SELLER_NAME } from '../config';
import { PRIVACY_SECTIONS } from '../privacy';
import { closeScreen } from '../screens';
import { T } from '../ui';

function fill(text: string) {
  return text.split('{SATICI}').join(SELLER_NAME).split('{EPOSTA}').join(SELLER_EMAIL);
}

export default function Privacy() {
  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.pad}>
        <Pressable onPress={closeScreen}>
          <T style={s.back}>← Kapat</T>
        </Pressable>
        <T style={s.title}>Gizlilik Politikası</T>
        {PRIVACY_SECTIONS.map((sec) => [
          <T key={sec.title + 'h'} style={s.h}>{sec.title}</T>,
          ...sec.body.map((p, i) => (
            <T key={sec.title + i} style={s.p}>{fill(p)}</T>
          )),
        ])}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 18, gap: 10 },
  back: { fontSize: 15, fontWeight: '800', color: colors.primary },
  title: { fontSize: 26, fontWeight: '900', color: colors.primary },
  h: { fontSize: 17, fontWeight: '900', marginTop: 10 },
  p: { fontSize: 14, color: colors.text, lineHeight: 21 },
});
