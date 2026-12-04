import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatDate, parseDate, todayISO } from '../age';
import { colors, radius } from '../colors';
import { WeightEntry, addWeight, deleteWeight, getWeights } from '../db';

// 12.5 -> "12,5" (en fazla 2 basamak)
function fmt(n: number) {
  return String(Math.round(n * 100) / 100).replace('.', ',');
}

export default function WeightSection({ petId }: { petId: number }) {
  const [entries, setEntries] = useState<WeightEntry[]>(getWeights(petId));
  const [kg, setKg] = useState('');
  const [date, setDate] = useState('');
  const [showAll, setShowAll] = useState(false);

  const refresh = () => setEntries(getWeights(petId));

  const onAdd = () => {
    const value = Number(kg.replace(',', '.'));
    if (!(value > 0) || value > 200) {
      Alert.alert('Kiloyu sayı olarak yaz', 'Örnek: 4,2');
      return;
    }
    let iso = todayISO();
    if (date.trim()) {
      const parsed = parseDate(date);
      if (!parsed) {
        Alert.alert('Tarihi GG.AA.YYYY biçiminde yaz', 'Örnek: 15.03.2027');
        return;
      }
      if (parsed > todayISO()) {
        Alert.alert('Gelecek bir tarih olamaz');
        return;
      }
      iso = parsed;
    }
    addWeight(petId, Math.round(value * 100) / 100, iso);
    setKg('');
    setDate('');
    refresh();
  };

  const onDelete = (e: WeightEntry) => {
    Alert.alert('Silinsin mi?', fmt(e.kg) + ' kg • ' + formatDate(e.date), [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          deleteWeight(e.id);
          refresh();
        },
      },
    ]);
  };

  // Grafik: son 6 kayıt
  const recent = entries.slice(-6);
  const kgs = recent.map((e) => e.kg);
  const min = kgs.length > 0 ? Math.min(...kgs) : 0;
  const max = kgs.length > 0 ? Math.max(...kgs) : 0;
  const barHeight = (v: number) =>
    max === min ? 50 : 20 + ((v - min) / (max - min)) * 60;

  // Son ölçümün bir öncekine göre farkı
  let changeText = '';
  if (entries.length >= 2) {
    const diff =
      entries[entries.length - 1].kg - entries[entries.length - 2].kg;
    const rounded = Math.round(diff * 100) / 100;
    if (rounded > 0) {
      changeText = '▲ Önceki ölçüme göre +' + fmt(rounded) + ' kg';
    } else if (rounded < 0) {
      changeText = '▼ Önceki ölçüme göre ' + fmt(rounded) + ' kg';
    } else {
      changeText = '● Önceki ölçümle aynı';
    }
  }

  const newestFirst = [...entries].reverse();
  const visible = showAll ? newestFirst : newestFirst.slice(0, 5);

  return (
    <View style={s.box}>
      <Text style={s.title}>⚖️ Kilo takibi</Text>

      {entries.length > 0 ? (
        <Text style={s.current}>
          Son kilo: {fmt(entries[entries.length - 1].kg)} kg (
          {formatDate(entries[entries.length - 1].date)})
        </Text>
      ) : (
        <Text style={s.info}>Henüz kilo kaydı yok. İlk ölçümü ekle.</Text>
      )}
      {changeText ? <Text style={s.change}>{changeText}</Text> : null}

      {recent.length >= 2 ? (
        <View style={s.chart}>
          {recent.map((e, i) => (
            <View key={e.id} style={s.barCol}>
              <Text style={s.barValue}>{fmt(e.kg)}</Text>
              <View
                style={[
                  s.bar,
                  {
                    height: barHeight(e.kg),
                    backgroundColor:
                      i === recent.length - 1 ? colors.accent : colors.secondary,
                  },
                ]}
              />
              <Text style={s.barLabel}>{formatDate(e.date).slice(0, 5)}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={s.row}>
        <TextInput
          style={[s.input, s.half]}
          placeholder="Kilo (kg)"
          placeholderTextColor={colors.secondary}
          value={kg}
          onChangeText={setKg}
          keyboardType="decimal-pad"
        />
        <TextInput
          style={[s.input, s.half]}
          placeholder="Tarih (boşsa bugün)"
          placeholderTextColor={colors.secondary}
          value={date}
          onChangeText={setDate}
          keyboardType="numbers-and-punctuation"
        />
      </View>
      <Pressable style={s.button} onPress={onAdd}>
        <Text style={s.buttonText}>Kilo ekle</Text>
      </Pressable>

      {visible.map((e) => (
        <Pressable key={e.id} style={s.rowItem} onLongPress={() => onDelete(e)}>
          <Text style={s.rowDate}>{formatDate(e.date)}</Text>
          <Text style={s.rowKg}>{fmt(e.kg)} kg</Text>
        </Pressable>
      ))}

      {entries.length > 5 ? (
        <Pressable onPress={() => setShowAll(!showAll)}>
          <Text style={s.more}>
            {showAll ? 'Daha az göster' : 'Tümünü göster (' + entries.length + ')'}
          </Text>
        </Pressable>
      ) : null}
      {entries.length > 0 ? (
        <Text style={s.hint}>Silmek için kayda uzun bas</Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    gap: 10,
    padding: 14,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.primary },
  info: { color: colors.textMuted },
  current: { color: colors.text, fontSize: 15, fontWeight: '600' },
  change: { color: colors.primary },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingTop: 8,
  },
  barCol: { alignItems: 'center', justifyContent: 'flex-end', flex: 1 },
  barValue: { fontSize: 11, color: colors.textMuted, marginBottom: 2 },
  bar: { width: 22, borderRadius: 6 },
  barLabel: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: radius.m,
    alignItems: 'center',
  },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '600' },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: radius.m,
    backgroundColor: colors.background,
  },
  rowDate: { color: colors.textMuted },
  rowKg: { fontWeight: '700', color: colors.primary },
  more: { color: colors.primary, textAlign: 'center', fontWeight: '600' },
  hint: { textAlign: 'center', color: colors.secondary, fontSize: 12 },
});