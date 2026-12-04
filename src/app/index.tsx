import { useEffect, useState } from 'react';
import {
  Alert, BackHandler, FlatList, Pressable, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ageText } from '../age';
import { colors, radius } from '../colors';
import PetAvatar from '../components/PetAvatar';
import PetDetail from '../components/PetDetail';
import PetForm from '../components/PetForm';
import StoreBubble from '../components/StoreBubble';
import { Pet, PetInput, addPet, deletePet, getCareItems, getPets } from '../db';
import {
  cancelCareReminders, cancelFoodReminders, setupNotifications,
} from '../notifications';

export default function Home() {
  const [pets, setPets] = useState<Pet[]>(getPets());
  const [selected, setSelected] = useState<Pet | null>(null);
  const [adding, setAdding] = useState(false);

  const refresh = () => setPets(getPets());

  // Detaydan listeye dön ve listeyi yenile (fotoğraf, düzenleme vs. değişmiş olabilir)
  const goBack = () => {
    setSelected(null);
    refresh();
  };

  useEffect(() => {
    setupNotifications();
  }, []);

  // Android geri tuşu: form ya da detay açıkken listeye dön
  useEffect(() => {
    if (!selected && !adding) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (adding) {
        setAdding(false);
      } else {
        goBack();
      }
      return true;
    });
    return () => sub.remove();
  }, [selected, adding]);

  const onSaveNew = (values: PetInput) => {
    addPet(values);
    setAdding(false);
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
          cancelFoodReminders(p.id);
          deletePet(p.id);
          refresh();
        },
      },
    ]);
  };

  if (adding) {
    return (
      <PetForm
        title="Yeni hayvan"
        submitLabel="Ekle"
        onSave={onSaveNew}
        onCancel={() => setAdding(false)}
      />
    );
  }

  if (selected) {
    return <PetDetail pet={selected} onBack={goBack} />;
  }

  const header = (
    <View>
      <Text style={s.title}>🐾 Patilerim</Text>
      <View style={s.titleAccent} />
      <Pressable style={s.button} onPress={() => setAdding(true)}>
        <Text style={s.buttonText}>＋ Yeni hayvan ekle</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={s.container}>
      <FlatList
        data={pets}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={header}
        ListEmptyComponent={<Text style={s.empty}>Henüz hayvan eklemedin.</Text>}
        ListFooterComponent={
          <Text style={s.hint}>Detay için karta dokun, silmek için uzun bas</Text>
        }
        renderItem={({ item }) => {
          const info = [item.type, item.breed, item.gender, ageText(item.birthDate)]
            .filter(Boolean)
            .join(' • ');
          const traitText = item.traits ? item.traits.split(',').join(', ') : '';
          return (
            <Pressable
              style={s.card}
              onPress={() => setSelected(item)}
              onLongPress={() => onDelete(item)}
            >
              <PetAvatar photo={item.photo} size={56} />
              <View style={s.cardText}>
                <Text style={s.cardName}>{item.name}</Text>
                <Text style={s.cardSub}>{info}</Text>
                {traitText ? <Text style={s.cardTraits}>{traitText}</Text> : null}
              </View>
            </Pressable>
          );
        }}
      />
      <StoreBubble />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: colors.background },
  title: { fontSize: 30, fontWeight: '800', color: colors.primary },
  titleAccent: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent,
    marginTop: 6,
    marginBottom: 16,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: radius.m,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '600' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  cardText: { flex: 1 },
  cardName: { fontSize: 18, fontWeight: '700', color: colors.primary },
  cardSub: { color: colors.textMuted, marginTop: 2 },
  cardTraits: { color: colors.textMuted, marginTop: 4, fontStyle: 'italic' },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 24 },
  hint: { textAlign: 'center', color: colors.secondary, fontSize: 12, marginTop: 8 },
});