import { useState } from 'react';
import {
    Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    CareItem, Pet, addCareItem, deleteCareItem, getCareItems, toggleCareItem,
} from '../db';

const KINDS = ['Aşı', 'İlaç', 'Randevu'];

function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function parseDate(text: string): string | null {
  const m = text.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!m) return null;
  const dd = m[1];
  const mm = m[2];
  const yyyy = m[3];
  const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  if (
    d.getFullYear() !== Number(yyyy) ||
    d.getMonth() !== Number(mm) - 1 ||
    d.getDate() !== Number(dd)
  ) {
    return null;
  }
  return yyyy + '-' + mm + '-' + dd;
}

function formatDate(iso: string) {
  const parts = iso.split('-');
  return parts[2] + '.' + parts[1] + '.' + parts[0];
}

export default function PetDetail({ pet, onBack }: { pet: Pet; onBack: () => void }) {
  const [items, setItems] = useState<CareItem[]>(getCareItems(pet.id));
  const [kind, setKind] = useState('Aşı');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');

  const refresh = () => setItems(getCareItems(pet.id));

  const onAdd = () => {
    const iso = parseDate(date);
    if (!title.trim()) {
      Alert.alert('Lütfen bir başlık yaz (örn. Kuduz aşısı)');
      return;
    }
    if (!iso) {
      Alert.alert('Tarihi GG.AA.YYYY biçiminde yaz', 'Örnek: 15.03.2027');
      return;
    }
    const id = addCareItem(pet.id, kind, title.trim(), iso);
    setTitle('');
    setDate('');
    refresh();
  };

  const onDelete = (it: CareItem) => {
    Alert.alert('Silinsin mi?', it.title, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          deleteCareItem(it.id);
          refresh();
        },
      },
    ]);
  };

  const today = todayISO();

  return (
    <SafeAreaView style={s.container}>
      <Pressable onPress={onBack}>
        <Text style={s.back}>← Geri</Text>
      </Pressable>
      <Text style={s.title}>{pet.name}</Text>
      <Text style={s.sub}>
        {pet.type}
        {pet.birthDate ? ' • ' + pet.birthDate : ''}
      </Text>

      <View style={s.form}>
        <View style={s.row}>
          {KINDS.map((k) => (
            <Pressable
              key={k}
              onPress={() => setKind(k)}
              style={[s.chip, kind === k && s.chipActive]}
            >
              <Text style={kind === k ? s.chipTextActive : s.chipText}>{k}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={s.input}
          placeholder="Başlık (örn. Kuduz aşısı)"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={s.input}
          placeholder="Tarih (GG.AA.YYYY)"
          value={date}
          onChangeText={setDate}
          keyboardType="numbers-and-punctuation"
        />
        <Pressable style={s.button} onPress={onAdd}>
          <Text style={s.buttonText}>Kayıt ekle</Text>
        </Pressable>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        ListEmptyComponent={<Text style={s.empty}>Henüz kayıt yok.</Text>}
        renderItem={({ item }) => {
          const overdue = !item.done && item.dueDate < today;
          return (
            <Pressable style={s.card} onLongPress={() => onDelete(item)}>
              <Pressable
                onPress={() => {
                  const nowDone = !item.done;
                  toggleCareItem(item.id, nowDone);
                  refresh();
                }}
                style={[s.check, item.done ? s.checkOn : null]}
              >
                <Text style={s.checkMark}>{item.done ? '✓' : ''}</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={[s.cardTitle, item.done ? s.doneText : null]}>
                  {item.title}
                </Text>
                <Text style={[s.cardSub, overdue ? s.overdue : null]}>
                  {item.kind} • {formatDate(item.dueDate)}
                  {overdue ? ' • Gecikti' : ''}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
      <Text style={s.hint}>Tamamlamak için kutuya dokun, silmek için uzun bas</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  back: { color: '#2f855a', fontSize: 16, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '700' },
  sub: { color: '#666', marginBottom: 8 },
  form: { gap: 10, marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  chipActive: { backgroundColor: '#2f855a', borderColor: '#2f855a' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff' },
  button: {
    backgroundColor: '#2f855a',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f4f6f4',
    marginBottom: 8,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#2f855a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: '#2f855a' },
  checkMark: { color: '#fff', fontWeight: '700' },
  cardTitle: { fontSize: 17, fontWeight: '600' },
  doneText: { textDecorationLine: 'line-through', color: '#999' },
  cardSub: { color: '#666', marginTop: 2 },
  overdue: { color: '#c53030', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#888', marginTop: 24 },
  hint: { textAlign: 'center', color: '#aaa', fontSize: 12, marginTop: 8 },
});