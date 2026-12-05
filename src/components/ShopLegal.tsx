import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../colors';
import { LEGAL_TITLES, LegalKey, legalText } from '../legal';

export default function ShopLegal({
  docKey,
  onClose,
}: {
  docKey: LegalKey;
  onClose: () => void;
}) {
  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <Pressable onPress={onClose} hitSlop={8}>
          <Text style={s.close}>✕ Kapat</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.title}>{LEGAL_TITLES[docKey]}</Text>
        <Text style={s.body}>{legalText(docKey)}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 16, paddingVertical: 12 },
  close: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  title: { fontSize: 20, fontWeight: '800', color: colors.primary },
  body: { fontSize: 14, color: colors.text, lineHeight: 21 },
});