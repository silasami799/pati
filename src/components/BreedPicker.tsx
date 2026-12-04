import { useState } from 'react';
import {
    FlatList, Modal, Pressable, StyleSheet, Text, TextInput
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius } from '../colors';

export default function BreedPicker({
  visible,
  title,
  options,
  selected,
  onPick,
  onCustom,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: string[];
  selected: string;
  onPick: (value: string) => void;
  onCustom: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLocaleLowerCase('tr');
  const shown = q
    ? options.filter((o) => o.toLocaleLowerCase('tr').includes(q))
    : options;

  const close = () => {
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      {/* Modal ayrı bir katman olduğu için güvenli alanı burada yeniden ölçmesi gerekiyor */}
      <SafeAreaProvider>
        <SafeAreaView style={s.container}>
          <Pressable onPress={close} hitSlop={12}>
            <Text style={s.back}>← Geri</Text>
          </Pressable>
          <Text style={s.title}>{title}</Text>

          <TextInput
            style={s.search}
            placeholder="Ara..."
            placeholderTextColor={colors.secondary}
            value={query}
            onChangeText={setQuery}
          />

          <Pressable
            style={s.custom}
            onPress={() => {
              setQuery('');
              onCustom();
            }}
          >
            <Text style={s.customText}>✍️ Listede yok, elle yaz</Text>
          </Pressable>

          <FlatList
            data={shown}
            keyExtractor={(o) => o}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={s.empty}>Sonuç yok. Yukarıdan elle yazabilirsin.</Text>
            }
            renderItem={({ item }) => (
              <Pressable
                style={[s.row, item === selected && s.rowActive]}
                onPress={() => {
                  setQuery('');
                  onPick(item);
                }}
              >
                <Text style={[s.rowText, item === selected && s.rowTextActive]}>
                  {item}
                </Text>
              </Pressable>
            )}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.background },
  back: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 12,
  },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.surface,
    color: colors.text,
    marginBottom: 10,
  },
  custom: {
    padding: 14,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
    marginBottom: 10,
  },
  customText: { color: colors.primary, fontWeight: '600', fontSize: 15 },
  row: {
    padding: 14,
    borderRadius: radius.m,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 6,
  },
  rowActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  rowText: { color: colors.text, fontSize: 16 },
  rowTextActive: { color: colors.onPrimary, fontWeight: '600' },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 24 },
});