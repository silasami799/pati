import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { parseDate } from '../age';
import { colors } from '../colors';
import Icon from '../icons';
import { addCareItem, getPets } from '../db';
import { scheduleCareReminders } from '../notifications';
import { useSelectedPetId } from '../petStore';
import { closeScreen } from '../screens';
import { T } from '../ui';

export default function Appointment() {
  const selectedId = useSelectedPetId();
  const pets = getPets();
  const pet = pets.find((p) => p.id === selectedId) ?? pets[0] ?? null;
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');

  const onSave = async () => {
    if (!pet) return;
    const iso = parseDate(date);
    if (!title.trim()) {
      Alert.alert('Randevu için kısa bir başlık yaz', 'Örnek: Karma aşı kontrolü');
      return;
    }
    if (!iso) {
      Alert.alert('Tarihi GG.AA.YYYY biçiminde yaz', 'Örnek: 15.03.2027');
      return;
    }
    const id = addCareItem(pet.id, 'Randevu', title.trim(), iso);
    const ok = await scheduleCareReminders(id, 'Randevu', title.trim(), iso);
    setTitle('');
    setDate('');
    Alert.alert(
      'Randevu kaydedildi',
      ok ? 'Hatırlatma kuruldu.' : 'Bildirim izni kapalı olduğu için hatırlatma kurulamadı.',
      [{ text: 'Tamam', onPress: () => closeScreen() }]
    );
  };

  const findVet = () => {
    Linking.openURL('https://www.google.com/maps/search/veteriner').catch(() =>
      Alert.alert('Harita açılamadı', 'Lütfen tekrar dene.')
    );
  };

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => closeScreen()}>
          <T style={s.back}>← Geri</T>
        </Pressable>
        <T style={s.title}>Veteriner randevusu</T>
        <T style={s.muted}>
          Randevuyu kliniğinden al, buraya kaydet; günü gelince sana hatırlatalım.
        </T>

        <Pressable style={s.mapBtn} onPress={findVet}>
          <T style={{ fontSize: 15, fontWeight: '800', color: colors.primaryDark }}>Yakındaki veterinerleri bul (Harita)</T>
        </Pressable>

        {pet ? (
          <View style={s.card}>
            <T style={{ fontSize: 14, fontWeight: '800' }}>{pet.name} için randevu</T>
            <TextInput
              style={s.input}
              placeholder="Başlık (örn. Karma aşı kontrolü)"
              placeholderTextColor="#8A8696"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={s.input}
              placeholder="Tarih (GG.AA.YYYY)"
              placeholderTextColor="#8A8696"
              value={date}
              onChangeText={setDate}
              keyboardType="numbers-and-punctuation"
            />
            <Pressable style={s.save} onPress={onSave}>
              <Icon name="calendar" size={18} color="#FFFFFF" stroke={2.2} />
              <T style={s.saveText}>Randevuyu kaydet</T>
            </Pressable>
          </View>
        ) : (
          <T style={s.muted}>Önce bir dost ekle.</T>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 18, gap: 14 },
  back: { fontSize: 15, fontWeight: '800', color: colors.primary },
  title: { fontSize: 26, fontWeight: '900', color: colors.primary },
  muted: { fontSize: 13, color: colors.textMuted },
  mapBtn: { height: 48, borderRadius: 16, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, gap: 12 },
  input: {
    backgroundColor: colors.background,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    fontFamily: 'Nunito_500Medium',
    fontSize: 15,
    color: colors.text,
  },
  save: { height: 50, borderRadius: 16, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
