import { useEffect, useState } from 'react';
import {
    Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PetDetail from '../components/PetDetail';
import { Pet, addPet, deletePet, getCareItems, getPets } from '../db';
import { cancelCareReminders, setupNotifications } from '../notifications';

const TYPES = ['Kedi', 'Köpek', 'Diğer'];

export default function Home() {
  const [pets, setPets] = useState<Pet[]>(getPets());
  const [name, setName] = useState('');
  const [type, setType] = useState('Kedi');
  const [birth, setBirth] = useState('');
  const [selected, setSelected] = useState<Pet | null>(null);

  useEffect(() => {
    setupNotifications();
  }, []);

  const refresh = () => setPets(getPets());

  const onAdd = () => {
    if (!name.trim()) {
      Alert.alert('Lütfen bir isim yaz');
      return;
    }
    addPet(name.trim(), type, birth.trim() || null);
    setName('');
    setBirth('');
    refresh();
  };

  const onDelete = (p: Pet) => {
    Alert.alert('Silinsin mi?', p.name, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          getCareItems(p.id).forEach((i) => cancelCareReminders(i.id));
          deletePet(p.id);
          refresh();
        },
      },
    ]);
  };

  if (selected) {
    return <PetDetail pet={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <SafeAreaView style={s.container}>
      <Text style={s.title}>🐾 Patilerim</Text>

      <View style={s.form}>
        <TextInput
          style={s.input}
          placeholder="Hayvanın adı"
          value={name}
          onChangeText={setName}
        />
        <View style={s.row}>
          {TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={[s.chip, type === t && s.chipActive]}
            >
              <Text style={type === t ? s.chipTextActive : s.chipText}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={s.input}
          placeholder="Doğum tarihi (GG.AA.YYYY, isteğe bağlı)"
          value={birth}
          onChangeText={setBirth}
        />
        <Pressable style={s.button} onPress={onAdd}>
          <Text style={s.buttonText}>Ekle</Text>
        </Pressable>
      </View>

      <FlatList
        data={pets}
        keyExtractor={(p) => String(p.id)}
        ListEmptyComponent={<Text style={s.empty}>Henüz hayvan eklemedin.</Text>}
        renderItem={({ item }) => (
          <Pressable
            style={s.card}
            onPress={() => setSelected(item)}
            onLongPress={() => onDelete(item)}
          >
            <Text style={s.cardName}>{item.name}</Text>
            <Text style={s.cardSub}>
              {item.type}
              {item.birthDate ? ' • ' + item.birthDate : ''}
            </Text>
          </Pressable>
        )}
      />
      <Text style={s.hint}>Detay için karta dokun, silmek için uzun bas</Text>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 12 },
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
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#f4f6f4',
    marginBottom: 8,
  },
  cardName: { fontSize: 18, fontWeight: '600' },
  cardSub: { color: '#666', marginTop: 2 },
  empty: { textAlign: 'center', color: '#888', marginTop: 24 },
  hint: { textAlign: 'center', color: '#aaa', fontSize: 12, marginTop: 8 },
});