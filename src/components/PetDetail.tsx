import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import {
  Alert, BackHandler, FlatList, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  addDaysISO, ageText, daysBetween, formatDate, parseDate, todayISO,
} from '../age';
import { colors, radius } from '../colors';
import { STORE_NAME, STORE_URL } from '../config';
import {
  CareItem, Food, Pet, PetInput, addCareItem, deleteCareItem, getCareItems,
  getFood, getPet, saveFood, toggleCareItem, updatePet,
} from '../db';
import {
  cancelCareReminders, scheduleCareReminders, scheduleFoodReminders,
  testNotification,
} from '../notifications';
import { fieldsFor, parseExtras } from '../petOptions';
import PetForm from './PetForm';
import PetPhotoPicker from './PetPhotoPicker';
import StoreBubble from './StoreBubble';
import WeightSection from './WeightSection';

const KINDS = ['Aşı', 'İlaç', 'Randevu'];

// Geçmişte varsayılan olarak kaç kayıt görünsün
const HISTORY_LIMIT = 5;

// Hızlı kayıt düğmeleri: her tür için ayrı liste. Türü yoksa "Diğer" kullanılır.
const QUICK: Record<string, string[]> = {
  Kedi: ['Kum temizliği', 'Tarama', 'Tırnak kesimi', 'Banyo'],
  Köpek: ['Yürüyüş', 'Banyo', 'Tırnak kesimi', 'Diş fırçalama'],
  Kuş: ['Kafes temizliği', 'Su yenileme', 'Yem verme', 'Kafes dışı uçuş'],
  Balık: ['Su değişimi', 'Filtre temizliği', 'Yem verme', 'Su testi'],
  Tavşan: ['Kafes temizliği', 'Taze ot/sebze', 'Tırnak kesimi', 'Tarama'],
  Hamster: ['Kafes temizliği', 'Talaş değişimi', 'Yem verme', 'Su yenileme'],
  Sürüngen: ['Teraryum temizliği', 'Su yenileme', 'Yem verme', 'Işık/ısı kontrolü'],
  Diğer: ['Yem verme', 'Su yenileme', 'Temizlik', 'Bakım'],
};

const NO_PERMISSION_TITLE = 'Kaydedildi ama hatırlatma kurulamadı';
const NO_PERMISSION_BODY =
  'Bildirim izni kapalı görünüyor. Telefon ayarlarından izin verirsen hatırlatmalar gelir.';

function foodRunoutISO(bagGrams: number, dailyGrams: number, startISO: string) {
  return addDaysISO(startISO, Math.floor(bagGrams / dailyGrams));
}

async function openStore() {
  if (!STORE_URL) {
    Alert.alert(STORE_NAME + ' yakında açılıyor 🛍️', 'Çok yakında burada olacak.');
    return;
  }
  try {
    await WebBrowser.openBrowserAsync(STORE_URL);
  } catch (e) {
    Alert.alert('Mağaza şu an açılamadı', 'Lütfen daha sonra tekrar dene.');
  }
}

export default function PetDetail({ pet, onBack }: { pet: Pet; onBack: () => void }) {
  const [current, setCurrent] = useState<Pet>(pet);
  const [editing, setEditing] = useState(false);
  const [items, setItems] = useState<CareItem[]>(getCareItems(pet.id));
  const [kind, setKind] = useState('Aşı');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [food, setFood] = useState<Food | null>(getFood(pet.id));
  const [bagKg, setBagKg] = useState('');
  const [dailyG, setDailyG] = useState('');
  const [toast, setToast] = useState('');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ekrandan çıkınca bekleyen zamanlayıcıyı temizle
  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Android geri tuşu: düzenleme açıkken sadece düzenlemeyi kapat
  useEffect(() => {
    if (!editing) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setEditing(false);
      return true;
    });
    return () => sub.remove();
  }, [editing]);

  const quick = QUICK[current.type] ?? QUICK['Diğer'];

  const refresh = () => setItems(getCareItems(pet.id));

  const startEdit = () => {
    // Fotoğraf gibi sonradan değişenleri de almak için güncel kaydı oku
    const fresh = getPet(pet.id);
    if (fresh) setCurrent(fresh);
    setEditing(true);
  };

  const onSaveEdit = (values: PetInput) => {
    updatePet(pet.id, values);
    const fresh = getPet(pet.id);
    if (fresh) setCurrent(fresh);
    setEditing(false);
  };

  // Hızlı kayıt: bugünün tarihiyle ekle, hemen "yapıldı" işaretle, bildirim kurma
  const onQuick = (label: string) => {
    const id = addCareItem(pet.id, 'Bakım', label, todayISO());
    toggleCareItem(id, true);
    refresh();
    setToast('✓ ' + label + ' kaydedildi');
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2000);
  };

  const onAdd = async () => {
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
    const ok = await scheduleCareReminders(id, kind, title.trim(), iso);
    setTitle('');
    setDate('');
    refresh();
    if (!ok) {
      Alert.alert(NO_PERMISSION_TITLE, NO_PERMISSION_BODY);
    }
  };

  const onDelete = (it: CareItem) => {
    Alert.alert('Silinsin mi?', it.title, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          cancelCareReminders(it.id);
          deleteCareItem(it.id);
          refresh();
        },
      },
    ]);
  };

  const onSaveFood = async () => {
    const bag = Number(bagKg.replace(',', '.'));
    const daily = Number(dailyG.replace(',', '.'));
    if (!(bag > 0) || !(daily > 0)) {
      Alert.alert('Torba kilosunu ve günlük gramı sayı olarak yaz', 'Örnek: 2 ve 60');
      return;
    }
    const startISO = todayISO();

    // Eski torbadan kalan mamayı hesapla, yeni torbaya ekle
    let leftover = 0;
    if (food) {
      const daysUsed = Math.max(0, daysBetween(food.startDate, startISO));
      leftover = Math.max(0, food.bagGrams - daysUsed * food.dailyGrams);
    }
    const totalGrams = leftover + bag * 1000;

    saveFood(pet.id, totalGrams, daily, startISO);
    const ok = await scheduleFoodReminders(
      pet.id,
      current.name,
      foodRunoutISO(totalGrams, daily, startISO)
    );
    setFood(getFood(pet.id));
    setBagKg('');
    setDailyG('');
    if (!ok) {
      Alert.alert(NO_PERMISSION_TITLE, NO_PERMISSION_BODY);
    }
  };

  // Düzenleme açıksa sadece formu göster
  if (editing) {
    return (
      <PetForm
        initial={current}
        title="Hayvanı düzenle"
        submitLabel="Kaydet"
        onSave={onSaveEdit}
        onCancel={() => setEditing(false)}
      />
    );
  }

  const today = todayISO();
  const foodRunout = food
    ? foodRunoutISO(food.bagGrams, food.dailyGrams, food.startDate)
    : null;
  const daysLeft = foodRunout ? daysBetween(today, foodRunout) : 0;

  // Yaklaşan (tamamlanmamış) ve geçmiş (tamamlanmış) kayıtları ayır
  const upcoming = items.filter((i) => !i.done);
  const history = items
    .filter((i) => i.done)
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate) || b.id - a.id);
  const shownHistory = showAllHistory ? history : history.slice(0, HISTORY_LIMIT);

  // Bilgiler kutusu için satırlar
  const infoRows: [string, string][] = [];
  if (current.breed) infoRows.push(['Cins', current.breed]);
  if (current.gender) infoRows.push(['Cinsiyet', current.gender]);
  if (current.birthDate) {
    const a = ageText(current.birthDate);
    infoRows.push(['Doğum tarihi', current.birthDate + (a ? ' (' + a + ')' : '')]);
  }
  if (current.traits) infoRows.push(['Huy', current.traits.split(',').join(', ')]);
  const extras = parseExtras(current.extras);
  for (const f of fieldsFor(current.type)) {
    if (extras[f.key]) infoRows.push([f.key, extras[f.key]]);
  }

  const renderCare = (item: CareItem) => {
    const overdue = !item.done && item.dueDate < today;
    return (
      <Pressable style={s.card} onLongPress={() => onDelete(item)}>
        <Pressable
          onPress={() => {
            const nowDone = !item.done;
            toggleCareItem(item.id, nowDone);
            if (nowDone) {
              cancelCareReminders(item.id);
            } else {
              scheduleCareReminders(item.id, item.kind, item.title, item.dueDate);
            }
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
  };

  const header = (
    <View>
      <Pressable onPress={onBack}>
        <Text style={s.back}>← Geri</Text>
      </Pressable>
      <PetPhotoPicker petId={pet.id} initialPhoto={current.photo} />
      <Text style={s.title}>{current.name}</Text>
      <View style={s.titleAccent} />
      <Text style={s.sub}>{current.type}</Text>

      <View style={s.infoBox}>
        <View style={s.infoHead}>
          <Text style={s.infoTitle}>📋 Bilgiler</Text>
          <Pressable style={s.editBtn} onPress={startEdit}>
            <Text style={s.editText}>✏️ Düzenle</Text>
          </Pressable>
        </View>
        {infoRows.length > 0 ? (
          infoRows.map(([label, value]) => (
            <View key={label} style={s.infoRow}>
              <Text style={s.infoLabel}>{label}</Text>
              <Text style={s.infoValue}>{value}</Text>
            </View>
          ))
        ) : (
          <Text style={s.infoEmpty}>
            Henüz bilgi eklenmedi. Düzenle'ye dokunarak ekleyebilirsin.
          </Text>
        )}
      </View>

      {__DEV__ ? (
        <Pressable style={s.testBtn} onPress={testNotification}>
          <Text style={s.testText}>🔔 Bildirimi test et (5 sn)</Text>
        </Pressable>
      ) : null}

      <View style={s.quickBox}>
        <Text style={s.quickTitle}>⚡ Hızlı kayıt</Text>
        <View style={s.quickRow}>
          {quick.map((q) => (
            <Pressable key={q} style={s.quickBtn} onPress={() => onQuick(q)}>
              <Text style={s.quickText}>{q}</Text>
            </Pressable>
          ))}
        </View>
        {toast ? <Text style={s.toast}>{toast}</Text> : null}
        <Text style={s.quickHint}>Dokununca bugünün tarihiyle kaydedilir.</Text>
      </View>

      <View style={s.foodBox}>
        <Text style={s.foodTitle}>🍽 Mama takibi</Text>
        {foodRunout ? (
          daysLeft > 0 ? (
            <Text style={s.foodInfo}>
              Mama yaklaşık {daysLeft} gün yeter (bitiş: {formatDate(foodRunout)})
            </Text>
          ) : (
            <Text style={s.foodWarn}>
              Mama bitmiş olabilir. Yeni torba aldıysan aşağıdan güncelle.
            </Text>
          )
        ) : (
          <Text style={s.foodInfo}>
            Torba ve günlük miktarı girersen mama bitmeden hatırlatırım.
          </Text>
        )}
        <View style={s.row}>
          <TextInput
            style={[s.input, s.half]}
            placeholder="Torba (kg)"
            placeholderTextColor={colors.secondary}
            value={bagKg}
            onChangeText={setBagKg}
            keyboardType="decimal-pad"
          />
          <TextInput
            style={[s.input, s.half]}
            placeholder="Günlük (gram)"
            placeholderTextColor={colors.secondary}
            value={dailyG}
            onChangeText={setDailyG}
            keyboardType="decimal-pad"
          />
        </View>
        {food ? (
          <Text style={s.foodHint}>
            Girdiğin torba, eski torbadan kalan mamanın üzerine eklenir.
          </Text>
        ) : null}
        <Pressable style={s.button} onPress={onSaveFood}>
          <Text style={s.buttonText}>
            {food ? 'Yeni torba aldım / güncelle' : 'Mama takibini başlat'}
          </Text>
        </Pressable>
        <Pressable style={s.storeBtn} onPress={openStore}>
          <Text style={s.storeText}>🛒 Mağazaya git</Text>
        </Pressable>
      </View>

      <WeightSection petId={pet.id} />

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
          placeholderTextColor={colors.secondary}
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={s.input}
          placeholder="Tarih (GG.AA.YYYY)"
          placeholderTextColor={colors.secondary}
          value={date}
          onChangeText={setDate}
          keyboardType="numbers-and-punctuation"
        />
        <Pressable style={s.button} onPress={onAdd}>
          <Text style={s.buttonText}>Kayıt ekle</Text>
        </Pressable>
      </View>

      <Text style={s.sectionTitle}>📅 Yaklaşan kayıtlar</Text>
    </View>
  );

  const footer = (
    <View>
      <Text style={s.sectionTitle}>🕘 Geçmiş</Text>
      {history.length === 0 ? (
        <Text style={s.empty}>Henüz geçmiş kayıt yok.</Text>
      ) : (
        shownHistory.map((it) => <View key={it.id}>{renderCare(it)}</View>)
      )}
      {history.length > HISTORY_LIMIT ? (
        <Pressable onPress={() => setShowAllHistory(!showAllHistory)}>
          <Text style={s.more}>
            {showAllHistory ? 'Daha az göster' : 'Tümünü göster (' + history.length + ')'}
          </Text>
        </Pressable>
      ) : null}
      <Text style={s.hint}>Tamamlamak için kutuya dokun, silmek için uzun bas</Text>
    </View>
  );

  return (
    <SafeAreaView style={s.container}>
      <FlatList
        data={upcoming}
        keyExtractor={(i) => String(i.id)}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListEmptyComponent={<Text style={s.empty}>Yaklaşan kayıt yok.</Text>}
        ListFooterComponent={footer}
        renderItem={({ item }) => renderCare(item)}
      />
      <StoreBubble />
    </SafeAreaView>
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
  title: { fontSize: 28, fontWeight: '800', color: colors.primary },
  titleAccent: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent,
    marginTop: 6,
    marginBottom: 8,
  },
  sub: { color: colors.textMuted, marginBottom: 12 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginTop: 8,
    marginBottom: 8,
  },
  more: {
    color: colors.primary,
    fontWeight: '600',
    textAlign: 'center',
    padding: 10,
  },
  infoBox: {
    gap: 8,
    padding: 14,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  infoHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoTitle: { fontSize: 16, fontWeight: '700', color: colors.primary },
  editBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  editText: { color: colors.primary, fontWeight: '600' },
  infoRow: { flexDirection: 'row', gap: 8 },
  infoLabel: { width: 120, color: colors.textMuted },
  infoValue: { flex: 1, color: colors.text, fontWeight: '500' },
  infoEmpty: { color: colors.textMuted },
  testBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.secondary,
    backgroundColor: colors.surface,
    marginBottom: 12,
  },
  testText: { color: colors.primary },
  quickBox: {
    gap: 10,
    padding: 14,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  quickTitle: { fontSize: 16, fontWeight: '700', color: colors.primary },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  quickText: { color: colors.primary, fontWeight: '600' },
  toast: { color: colors.primary, fontWeight: '700' },
  quickHint: { color: colors.textMuted, fontSize: 12 },
  foodBox: {
    gap: 10,
    padding: 14,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  foodTitle: { fontSize: 16, fontWeight: '700', color: colors.primary },
  foodInfo: { color: colors.text },
  foodWarn: { color: colors.danger, fontWeight: '600' },
  foodHint: { color: colors.textMuted, fontSize: 12 },
  storeBtn: {
    padding: 12,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: colors.accent,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  storeText: { color: colors.primary, fontSize: 15, fontWeight: '600' },
  half: { flex: 1 },
  form: { gap: 10, marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text },
  chipTextActive: { color: colors.onPrimary },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: radius.m,
    alignItems: 'center',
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
    marginBottom: 8,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary },
  checkMark: { color: colors.onPrimary, fontWeight: '700' },
  cardTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  doneText: { textDecorationLine: 'line-through', color: colors.secondary },
  cardSub: { color: colors.textMuted, marginTop: 2 },
  overdue: { color: colors.danger, fontWeight: '600' },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 12, marginBottom: 12 },
  hint: { textAlign: 'center', color: colors.secondary, fontSize: 12, marginTop: 8 },
});