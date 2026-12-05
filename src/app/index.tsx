import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, BackHandler, Image, Pressable, ScrollView, StyleSheet, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { addDaysISO, ageText, daysBetween, todayISO } from '../age';
import { colors } from '../colors';
import Icon from '../icons';
import PetForm from '../components/PetForm';
import {
  CareItem, Pet, PetInput, addPet, countDocs, getCareItems, getFood, getPets, getWeights,
} from '../db';
import { setupNotifications } from '../notifications';
import { FREE_PET_LIMIT, usePlan } from '../premium';
import { possessive, setSelectedPetId, useSelectedPetId } from '../petStore';
import { Product, formatPrice, getProducts } from '../shop/products';
import { useStoreAccess } from '../shop/access';
import { addToCart } from '../shop/shopStore';
import { openScreen, useScreen } from '../screens';
import { openStore, STORE_PATH_BY_TYPE } from '../store';
import { T } from '../ui';

const MONTHS = ['OCA', 'ŞUB', 'MAR', 'NİS', 'MAY', 'HAZ', 'TEM', 'AĞU', 'EYL', 'EKİ', 'KAS', 'ARA'];
const DAY_LABELS = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];

function fmtKg(n: number) {
  return String(Math.round(n * 100) / 100).replace('.', ',');
}

function daysText(n: number) {
  if (n < 0) return 'Gecikti';
  if (n === 0) return 'Bugün';
  return n + ' gün';
}

function soon() {
  Alert.alert('Çok yakında', 'Bu özellik üzerinde çalışıyoruz.');
}

export default function Home() {
  const router = useRouter();
  const selectedId = useSelectedPetId();
  const [pets, setPets] = useState<Pet[]>(getPets());
  const [adding, setAdding] = useState(false);
  const [tick, setTick] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsState, setProductsState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [question, setQuestion] = useState('');
  const plan = usePlan();
  const storeOpen = useStoreAccess();
  const openScreenName = useScreen();

  // Pencere kapanınca sayıları yenile (belge sayısı vb.)
  useEffect(() => {
    if (openScreenName === null) {
      setPets(getPets());
      setTick((t) => t + 1);
    }
  }, [openScreenName]);

  // Ücretsiz planda dost sayısı sınırlı; dolunca Premium ekranı açılır
  const startAdd = () => {
    if (!plan.premium && getPets().length >= FREE_PET_LIMIT) {
      Alert.alert(
        'Dost sınırına ulaştın',
        'Ücretsiz planda ' + FREE_PET_LIMIT + ' dost ekleyebilirsin. Sınırsız dost için Premium.',
        [
          { text: 'Vazgeç', style: 'cancel' },
          { text: 'Premium', onPress: () => openScreen('premium') },
        ]
      );
      return;
    }
    setAdding(true);
  };

  const refresh = () => {
    setPets(getPets());
    setTick((t) => t + 1);
  };

  useFocusEffect(
    useCallback(() => {
      setPets(getPets());
      setTick((t) => t + 1);
    }, [])
  );

  useEffect(() => {
    setupNotifications();
  }, []);

  const loadProducts = () => {
    setProductsState('loading');
    getProducts()
      .then((list) => {
        setProducts(list);
        setProductsState('ok');
      })
      .catch(() => setProductsState('error'));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Android geri tuşu: form açıkken forma değil listeye dön
  useEffect(() => {
    if (!adding) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setAdding(false);
      return true;
    });
    return () => sub.remove();
  }, [adding]);

  const pet = pets.find((p) => p.id === selectedId) ?? pets[0] ?? null;

  // Seçili dostun özet verileri
  const data = useMemo(() => {
    if (!pet) return null;
    const today = todayISO();
    const items: CareItem[] = getCareItems(pet.id);
    const open = items.filter((i) => !i.done);
    const nextVaccine = open.filter((i) => i.kind === 'Aşı').sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
    const nextAny = open.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
    const vaccines = items.filter((i) => i.kind === 'Aşı');
    const weights = getWeights(pet.id);
    const food = getFood(pet.id);
    let foodDays: number | null = null;
    let foodPercent = 0;
    if (food && food.dailyGrams > 0) {
      const runout = addDaysISO(food.startDate, Math.floor(food.bagGrams / food.dailyGrams));
      foodDays = Math.max(0, daysBetween(today, runout));
      foodPercent = Math.max(0, Math.min(100, Math.round(((foodDays * food.dailyGrams) / food.bagGrams) * 100)));
    }
    const overdue = open.filter((i) => i.dueDate < today).length;
    return {
      docCount: countDocs(pet.id),
      today,
      nextVaccine,
      nextAny,
      vaccinesDone: vaccines.filter((i) => i.done).length,
      vaccinesTotal: vaccines.length,
      activeMeds: open.filter((i) => i.kind === 'İlaç').length,
      weights,
      food,
      foodDays,
      foodPercent,
      overdue,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pet?.id, tick]);

  const onSaveNew = (values: PetInput) => {
    addPet(values);
    setAdding(false);
    const list = getPets();
    setPets(list);
    // Yeni eklenen dost listenin başında (id DESC)
    if (list[0]) setSelectedPetId(list[0].id);
    setTick((t) => t + 1);
  };

  if (adding) {
    return (
      <PetForm
        title="Yeni dost"
        submitLabel="Ekle"
        onSave={onSaveNew}
        onCancel={() => setAdding(false)}
      />
    );
  }

  const openDetail = () => router.navigate('/health');

  const header = (
    <View style={s.header}>
      <View style={{ flex: 1 }}>
        <T style={s.logo}>DostiGo</T>
        <T style={s.greeting}>
          {pet ? 'Merhaba! Bugün ' + possessive(pet.name) + ' günü nasıl?' : 'Merhaba! Dostunu ekleyerek başla.'}
        </T>
      </View>
      <Pressable
        accessibilityLabel="Bildirimler"
        style={s.bellBtn}
        onPress={() => router.navigate('/health')}
      >
        <Icon name="bell" size={22} />
        {data && data.overdue > 0 ? <View style={s.bellDot} /> : null}
      </Pressable>
    </View>
  );

  const picker = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.pickerRow}>
      {pets.map((p) => {
        const active = pet?.id === p.id;
        return (
          <Pressable
            key={p.id}
            style={[s.chip, active ? s.chipActive : s.chipIdle]}
            onPress={() => {
              setSelectedPetId(p.id);
              setTick((t) => t + 1);
            }}
          >
            <View style={s.chipAvatar}>
              {p.photo ? (
                <Image source={{ uri: 'data:image/jpeg;base64,' + p.photo }} style={s.chipPhoto} />
              ) : (
                <Icon name="cat" size={20} color="#8A4A1F" />
              )}
            </View>
            <T style={{ fontSize: 15, fontWeight: '800', color: active ? '#FFFFFF' : colors.text }}>{p.name}</T>
          </Pressable>
        );
      })}
      <Pressable style={s.chipAdd} onPress={startAdd}>
        <T style={{ fontSize: 15, fontWeight: '700', color: '#4F4A45' }}>+ Dost ekle</T>
      </Pressable>
    </ScrollView>
  );

  // Dost yoksa karşılama kartı
  if (!pet || !data) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <ScrollView contentContainerStyle={s.content}>
          {header}
          {picker}
          <View style={s.welcome}>
            <View style={s.welcomeIcon}>
              <Icon name="cat" size={44} color="#8A4A1F" stroke={1.6} />
            </View>
            <T style={{ fontSize: 22, fontWeight: '900' }}>Henüz dost eklemedin</T>
            <T style={{ fontSize: 14, color: colors.textMuted, textAlign: 'center' }}>
              Dostunu ekle; aşı, mama ve kilo takibi burada görünsün.
            </T>
            <Pressable style={s.primaryBtn} onPress={startAdd}>
              <T style={s.primaryBtnText}>+ Dost ekle</T>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const info = [pet.type, ageText(pet.birthDate), pet.breed].filter(Boolean).join(' · ');

  // Durum etiketi
  let statusText = 'Her şey yolunda';
  let statusColor = '#1B6B3A';
  let statusBg = '#DDF3E4';
  if (data.overdue > 0) {
    statusText = 'Geciken işlem var';
    statusColor = '#9C2F1B';
    statusBg = '#FDE3DD';
  } else if ((data.foodDays !== null && data.foodDays <= 3) || (data.nextAny && daysBetween(data.today, data.nextAny.dueDate) <= 7)) {
    statusText = 'Yaklaşan işlem var';
    statusColor = '#8A4A12';
    statusBg = '#FFE9C7';
  }

  const lastWeight = data.weights.length > 0 ? data.weights[data.weights.length - 1] : null;
  const prevWeight = data.weights.length > 1 ? data.weights[data.weights.length - 2] : null;
  const vaccineDays = data.nextVaccine ? daysBetween(data.today, data.nextVaccine.dueDate) : null;

  // Kilo çizgisi (son 6 kayıt)
  const wPoints = data.weights.slice(-6);
  let polyPoints = '';
  let lastX = 118;
  let lastY = 20;
  if (wPoints.length > 0) {
    const kgs = wPoints.map((w) => w.kg);
    const min = Math.min(...kgs);
    const max = Math.max(...kgs);
    const pts = wPoints.map((w, i) => {
      const x = wPoints.length === 1 ? 118 : 2 + (116 * i) / (wPoints.length - 1);
      const y = max === min ? 20 : 28 - ((w.kg - min) / (max - min)) * 16;
      return { x, y };
    });
    polyPoints = pts.map((p) => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ');
    lastX = pts[pts.length - 1].x;
    lastY = pts[pts.length - 1].y;
  }
  let weightNote = 'Kilo kaydı ekle';
  if (lastWeight && prevWeight) {
    const diff = Math.round((lastWeight.kg - prevWeight.kg) * 100) / 100;
    weightNote = diff === 0 ? 'Değişmedi' : (diff > 0 ? '+' : '') + fmtKg(diff) + ' kg';
  } else if (lastWeight) {
    weightNote = 'İlk kayıt';
  }

  // Mama grafiği: son 7 günün etiketleri
  const dayLabels: string[] = [];
  for (let i = 6; i >= 1; i--) {
    const iso = addDaysISO(data.today, -i);
    const parts = iso.split('-');
    dayLabels.push(DAY_LABELS[new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getDay()]);
  }

  // Randevu / aşı kartı
  let apptDay = '';
  let apptMonth = '';
  let apptDiff = 0;
  if (data.nextAny) {
    const p = data.nextAny.dueDate.split('-');
    apptDay = String(Number(p[2]));
    apptMonth = MONTHS[Number(p[1]) - 1];
    apptDiff = daysBetween(data.today, data.nextAny.dueDate);
  }
  let apptBadge = 'Planlı';
  let apptBadgeColor = '#1B6B3A';
  let apptBadgeBg = '#DDF3E4';
  if (apptDiff < 0) {
    apptBadge = 'Gecikti';
    apptBadgeColor = '#9C2F1B';
    apptBadgeBg = '#FDE3DD';
  } else if (apptDiff <= 14) {
    apptBadge = 'Yaklaşıyor';
    apptBadgeColor = '#8A4A12';
    apptBadgeBg = '#FFE9C7';
  }

  // Mağazadan öneriler: dostun türüne uygun ürünler, yetmezse diğerleri
  const same = products.filter((p) => p.category === pet.type);
  const others = products.filter((p) => p.category !== pet.type);
  const picks = same.concat(others).slice(0, 2);
  const tileColors = ['#FFE4C4', '#E3F1EE'];
  const tileIconColors = ['#8A4A1F', '#1E6F6A'];

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {header}
        {picker}

        {/* Profil balonu */}
        <View style={s.profileCard}>
          <View style={s.row14}>
            <View style={s.profileAvatar}>
              {pet.photo ? (
                <Image source={{ uri: 'data:image/jpeg;base64,' + pet.photo }} style={s.profilePhoto} />
              ) : (
                <Icon name="cat" size={44} color="#8A4A1F" stroke={1.6} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <T style={{ fontSize: 24, fontWeight: '900' }}>{pet.name}</T>
              <T style={{ fontSize: 14, color: colors.textMuted, marginTop: 2 }}>{info}</T>
              <View style={[s.statusPill, { backgroundColor: statusBg }]}>
                <T style={{ fontSize: 12, fontWeight: '800', color: statusColor }}>{statusText}</T>
              </View>
            </View>
            <Pressable accessibilityLabel={pet.name + ' profili'} style={s.chevronBtn} onPress={openDetail}>
              <Icon name="chevron" size={18} stroke={2.2} />
            </Pressable>
          </View>
          <View style={s.statRow}>
            <View style={[s.stat, { backgroundColor: '#FFF1E6' }]}>
              <T style={{ fontSize: 12, color: '#6B5243', fontWeight: '700' }}>Kilo</T>
              <T style={s.statValue}>{lastWeight ? fmtKg(lastWeight.kg) + ' kg' : '—'}</T>
            </View>
            <View style={[s.stat, { backgroundColor: '#E3F1EE' }]}>
              <T style={{ fontSize: 12, color: '#2F5753', fontWeight: '700' }}>Sonraki aşı</T>
              <T style={s.statValue}>{vaccineDays === null ? '—' : daysText(vaccineDays)}</T>
            </View>
            <View style={[s.stat, { backgroundColor: '#FFF3CC' }]}>
              <T style={{ fontSize: 12, color: '#6B5A1F', fontWeight: '700' }}>Mama</T>
              <T style={s.statValue}>{data.foodDays === null ? '—' : data.foodDays + ' gün'}</T>
            </View>
          </View>
        </View>

        {/* Beslenme & Kilo */}
        <View style={[s.bubble, { backgroundColor: colors.peach, gap: 14 }]}>
          <View style={s.bubbleHead}>
            <View style={s.row10}>
              <View style={s.iconBox}>
                <Icon name="bowl" size={20} color={colors.accent} />
              </View>
              <T style={s.bubbleTitle}>Beslenme &amp; Kilo</T>
            </View>
            <Pressable onPress={openDetail}>
              <T style={{ fontSize: 14, fontWeight: '800', color: '#9C3D27' }}>Detay</T>
            </Pressable>
          </View>

          <View style={s.whiteCard}>
            <View style={s.baseline}>
              <T style={{ fontSize: 14, fontWeight: '800' }}>Günlük mama (g)</T>
              {data.food ? (
                <T style={{ fontSize: 12, color: colors.textMuted }}>Günlük plan · {data.food.dailyGrams} g</T>
              ) : null}
            </View>
            {data.food ? (
              <Svg width="100%" height={96} viewBox="0 0 300 96" style={{ marginTop: 10 }}>
                <Line x1="0" y1="30" x2="300" y2="30" stroke="#E8DED4" strokeDasharray="4 4" strokeWidth={1} />
                {[8, 50, 92, 134, 176, 218, 260].map((x, i) => (
                  <Rect key={x} x={x} y={30} width={28} height={50} rx={8} fill={i === 6 ? '#F2643D' : '#FFD2C2'} />
                ))}
                {dayLabels.map((l, i) => (
                  <SvgText key={i} x={22 + 42 * i} y={94} fontSize={10} fill="#6B6560" textAnchor="middle">
                    {l}
                  </SvgText>
                ))}
                <SvgText x={274} y={94} fontSize={10} fill="#2B2A28" fontWeight="800" textAnchor="middle">
                  Bugün
                </SvgText>
                <SvgText x={296} y={25} fontSize={10} fill="#8A7F75" textAnchor="end">
                  {'Hedef ' + data.food.dailyGrams + ' g'}
                </SvgText>
              </Svg>
            ) : (
              <T style={{ fontSize: 13, color: colors.textMuted, marginTop: 8 }}>
                Mama stoğunu ve günlük miktarı ekle, grafik burada görünsün.
              </T>
            )}
          </View>

          <View style={s.twoCol}>
            <View style={[s.whiteCard, { flex: 1 }]}>
              <T style={{ fontSize: 13, fontWeight: '800' }}>Kilo</T>
              <T style={{ fontSize: 22, fontWeight: '900', marginTop: 2 }}>
                {lastWeight ? fmtKg(lastWeight.kg) : '—'}
                {lastWeight ? <T style={{ fontSize: 13, fontWeight: '700', color: colors.textMuted }}> kg</T> : null}
              </T>
              {wPoints.length > 0 ? (
                <Svg width="100%" height={36} viewBox="0 0 120 36" style={{ marginTop: 6 }}>
                  {wPoints.length > 1 ? (
                    <Polyline
                      points={polyPoints}
                      fill="none"
                      stroke="#F2643D"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : null}
                  <Circle cx={lastX} cy={lastY} r={4} fill="#F2643D" />
                </Svg>
              ) : (
                <View style={{ height: 42 }} />
              )}
              <T style={{ fontSize: 12, color: '#1B6B3A', fontWeight: '800', marginTop: 4 }}>{weightNote}</T>
            </View>
            <View style={[s.whiteCard, { flex: 1 }]}>
              <T style={{ fontSize: 13, fontWeight: '800' }}>Mama stoğu</T>
              <T style={{ fontSize: 22, fontWeight: '900', marginTop: 2 }}>{data.food ? '%' + data.foodPercent : '—'}</T>
              <View style={s.track}>
                <View style={[s.trackFill, { flex: data.food ? data.foodPercent : 0 }]} />
                <View style={{ flex: data.food ? 100 - data.foodPercent : 100 }} />
              </View>
              <T style={{ fontSize: 12, color: colors.textMuted, marginTop: 8 }}>
                {data.foodDays === null ? 'Stok bilgisi yok' : 'Yaklaşık ' + data.foodDays + ' gün yeter'}
              </T>
            </View>
          </View>

          <Pressable style={[s.bigBtn, { backgroundColor: colors.accent }]} onPress={() => openStore(STORE_PATH_BY_TYPE[pet.type])}>
            <Icon name="refresh" size={18} color="#FFFFFF" stroke={2.2} />
            <T style={s.bigBtnText}>Aynı mamayı tekrar sipariş et</T>
          </Pressable>
          <Pressable style={s.outlineBtn} onPress={openDetail}>
            <T style={{ fontSize: 15, fontWeight: '800', color: '#7A3320' }}>+ Öğün veya kilo ekle</T>
          </Pressable>
        </View>

        {/* Sağlık & Veteriner */}
        <View style={[s.bubble, { backgroundColor: colors.mint, gap: 12 }]}>
          <View style={s.bubbleHead}>
            <View style={s.row10}>
              <View style={s.iconBox}>
                <Icon name="heart" size={20} color={colors.primary} />
              </View>
              <T style={s.bubbleTitle}>Sağlık &amp; Veteriner</T>
            </View>
            <Pressable onPress={openDetail}>
              <T style={{ fontSize: 14, fontWeight: '800', color: colors.primaryDark }}>Tümü</T>
            </Pressable>
          </View>

          {data.nextAny ? (
            <View style={[s.whiteCard, s.apptRow]}>
              <View style={s.dateBox}>
                <T style={{ fontSize: 20, fontWeight: '900', lineHeight: 22, color: '#FFFFFF' }}>{apptDay}</T>
                <T style={{ fontSize: 11, fontWeight: '800', color: '#FFFFFF' }}>{apptMonth}</T>
              </View>
              <View style={{ flex: 1 }}>
                <T style={{ fontSize: 16, fontWeight: '800' }}>{data.nextAny.title}</T>
                <T style={{ fontSize: 13, color: colors.textMuted }}>
                  {pet.name} · {apptDiff < 0 ? Math.abs(apptDiff) + ' gün önce' : apptDiff === 0 ? 'bugün' : apptDiff + ' gün sonra'}
                </T>
              </View>
              <View style={[s.badgePill, { backgroundColor: apptBadgeBg }]}>
                <T style={{ fontSize: 12, fontWeight: '800', color: apptBadgeColor }}>{apptBadge}</T>
              </View>
            </View>
          ) : (
            <View style={s.whiteCard}>
              <T style={{ fontSize: 15, fontWeight: '800' }}>Yaklaşan kayıt yok</T>
              <T style={{ fontSize: 13, color: colors.textMuted }}>Aşı, ilaç veya randevu ekleyince burada görünür.</T>
            </View>
          )}

          <View style={s.twoCol}>
            <Pressable style={[s.whiteCard, { flex: 1, gap: 6 }]} onPress={openDetail}>
              <Icon name="syringe" size={22} color={colors.primary} />
              <T style={{ fontSize: 15, fontWeight: '800' }}>Aşı karnesi</T>
              <T style={{ fontSize: 12, color: colors.textMuted }}>
                {data.vaccinesTotal === 0 ? 'Kayıt yok' : data.vaccinesDone + '/' + data.vaccinesTotal + ' tamamlandı'}
              </T>
            </Pressable>
            <Pressable style={[s.whiteCard, { flex: 1, gap: 6 }]} onPress={openDetail}>
              <Icon name="pill" size={22} color={colors.primary} />
              <T style={{ fontSize: 15, fontWeight: '800' }}>İlaçlar</T>
              <T style={{ fontSize: 12, color: colors.textMuted }}>{data.activeMeds} aktif hatırlatma</T>
            </Pressable>
          </View>

          <Pressable style={s.uploadBtn} onPress={() => openScreen('documents')}>
            <View style={s.uploadIcon}>
              <Icon name="upload" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <T style={{ fontSize: 15, fontWeight: '800' }}>Belge yükle</T>
              <T style={{ fontSize: 12, color: '#4F5E5B' }}>Tahlil, reçete, aşı kartı · fotoğraf</T>
            </View>
          </Pressable>

          <Pressable style={s.docsLink} onPress={() => openScreen('mydocs')}>
            <T style={{ fontSize: 14, fontWeight: '800', color: colors.primaryDark }}>
              Belgelerim ({data.docCount})
            </T>
            <Icon name="chevron" size={16} color={colors.primaryDark} stroke={2.2} />
          </Pressable>

          <Pressable style={[s.bigBtn, { backgroundColor: colors.primary }]} onPress={() => openScreen('appointment')}>
            <Icon name="calendar" size={18} color="#FFFFFF" stroke={2.2} />
            <T style={s.bigBtnText}>Veteriner randevusu ekle</T>
          </Pressable>
        </View>

        {/* Mağaza önerileri */}
        <View style={[s.bubble, { backgroundColor: colors.butter, gap: 12 }]}>
          <View style={s.bubbleHead}>
            <View>
              <T style={s.bubbleTitle}>{pet.name} için seçtik</T>
              <T style={{ fontSize: 13, color: '#5E5228' }}>Yaşına ve beslenmesine göre</T>
            </View>
            <Pressable onPress={() => openStore(STORE_PATH_BY_TYPE[pet.type])}>
              <T style={{ fontSize: 14, fontWeight: '800', color: '#6B4E0E' }}>Mağaza</T>
            </Pressable>
          </View>
          {!storeOpen ? (
            <View style={s.whiteCard}>
              <T style={{ fontSize: 14, fontWeight: '800' }}>Mağaza çok yakında</T>
              <T style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>
                Mama, oyuncak ve bakım ürünleri hazırlanıyor.
              </T>
            </View>
          ) : picks.length > 0 ? (
            <View style={s.twoCol}>
              {picks.map((p, i) => (
                <View key={p.id} style={[s.productCard, { flex: 1 }]}>
                  <View style={[s.productTile, { backgroundColor: tileColors[i % 2] }]}>
                    {p.image ? (
                      <Image source={{ uri: p.image }} style={s.productImg} resizeMode="cover" />
                    ) : (
                      <T style={{ fontSize: 40, color: tileIconColors[i % 2] }}>{p.emoji}</T>
                    )}
                  </View>
                  <T style={{ fontSize: 14, fontWeight: '800', lineHeight: 18 }} numberOfLines={2}>
                    {p.title}
                  </T>
                  <View style={s.priceRow}>
                    <T style={{ fontSize: 15, fontWeight: '900' }}>{formatPrice(p.price, p.currency)}</T>
                    <Pressable
                      accessibilityLabel={p.title + ' sepete ekle'}
                      style={s.addBtn}
                      onPress={() => addToCart(p)}
                    >
                      <T style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '800' }}>+</T>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={s.whiteCard}>
              <T style={{ fontSize: 14, fontWeight: '800' }}>
                {productsState === 'loading' ? 'Ürünler yükleniyor…' : productsState === 'error' ? 'Ürünler yüklenemedi' : 'Henüz ürün yok'}
              </T>
              {productsState === 'error' ? (
                <Pressable onPress={loadProducts} style={{ marginTop: 6 }}>
                  <T style={{ fontSize: 13, fontWeight: '800', color: colors.primary }}>Tekrar dene</T>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>

        {/* DostiGo AI */}
        <View style={[s.bubble, { backgroundColor: colors.lilac, gap: 12 }]}>
          <View style={s.row10}>
            <View style={s.iconBox}>
              <Icon name="sparkle" size={20} color={colors.purple} />
            </View>
            <View>
              <T style={s.bubbleTitle}>DostiGo AI'a sor</T>
              <T style={{ fontSize: 13, color: '#4F4870' }}>Bakım, beslenme, davranış</T>
            </View>
          </View>
          <View style={s.chipsWrap}>
            {['Bugün az yedi, normal mi?', 'Tüy dökümü arttı'].map((q) => (
              <Pressable key={q} style={s.aiChip} onPress={() => setQuestion(q)}>
                <T style={{ fontSize: 13, fontWeight: '700', color: '#3E3470' }}>{q}</T>
              </Pressable>
            ))}
          </View>
          <View style={s.askBox}>
            <TextInput
              style={s.askInput}
              placeholder={pet.name + ' hakkında bir şey sor…'}
              placeholderTextColor="#8A8696"
              value={question}
              onChangeText={setQuestion}
              accessibilityLabel="DostiGo AI'a soru yaz"
            />
            <Pressable
              accessibilityLabel="Gönder"
              style={s.sendBtn}
              onPress={() => {
                const q = question.trim();
                setQuestion('');
                if (q) router.navigate({ pathname: '/ai', params: { q } });
                else router.navigate('/ai');
              }}
            >
              <Icon name="send" size={18} color="#FFFFFF" stroke={2.2} />
            </Pressable>
          </View>
        </View>

        {/* Premium */}
        <Pressable style={s.premium} onPress={() => openScreen('premium')}>
          <View style={s.premiumGlow1} />
          <View style={s.premiumGlow2} />
          <View style={s.premiumTop}>
            <View style={s.crownCircle}>
              <Icon name="crown" size={26} color={colors.gold} />
            </View>
            <View style={s.premiumTag}>
              <T style={{ fontSize: 11, fontWeight: '900', color: colors.ink, letterSpacing: 1 }}>PREMIUM</T>
            </View>
          </View>
          <T style={{ fontSize: 22, fontWeight: '900', color: '#FFFFFF', lineHeight: 26 }}>
            Dostun için daha fazlası
          </T>
          <View style={s.premiumChips}>
            {['Sınırsız dost', '30 AI sorusu', 'Ücretsiz kargo'].map((c) => (
              <View key={c} style={s.premiumChip}>
                <T style={{ fontSize: 12, fontWeight: '800', color: '#FFFFFF' }}>{c}</T>
              </View>
            ))}
          </View>
          <View style={s.premiumBtn}>
            <T style={{ fontSize: 15, fontWeight: '900', color: colors.ink }}>
              {plan.premium ? 'Premium üyesin' : 'Avantajları keşfet'}
            </T>
          </View>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 16, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8 },
  logo: { fontSize: 30, fontWeight: '900', color: colors.primary, letterSpacing: -0.5, lineHeight: 32 },
  greeting: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  bellBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2B2A28',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.accentRed,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  pickerRow: { gap: 8, alignItems: 'center' },
  chip: {
    height: 44,
    paddingLeft: 6,
    paddingRight: 16,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipActive: { backgroundColor: colors.primary },
  chipIdle: { backgroundColor: colors.sand },
  chipAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFD9A8',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chipPhoto: { width: 32, height: 32 },
  chipAdd: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#B9B0A6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 18,
    gap: 14,
    shadowColor: '#2B2A28',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  row14: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  row10: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  profileAvatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#FFE4C4',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  profilePhoto: { width: 72, height: 72 },
  statusPill: { alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  chevronBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.sand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statRow: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10 },
  statValue: { fontSize: 18, fontWeight: '900' },
  bubble: { borderRadius: 28, padding: 18 },
  bubbleHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bubbleTitle: { fontSize: 19, fontWeight: '900' },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  whiteCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 14 },
  baseline: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  twoCol: { flexDirection: 'row', gap: 10 },
  track: { height: 10, borderRadius: 5, backgroundColor: '#F3E6DA', marginTop: 10, overflow: 'hidden', flexDirection: 'row' },
  trackFill: { height: 10, borderRadius: 5, backgroundColor: '#E08A3C' },
  bigBtn: {
    height: 50,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bigBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  outlineBtn: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E7B9A3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  apptRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dateBox: {
    width: 52,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    paddingVertical: 6,
  },
  badgePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  uploadBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#8FC2BB',
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  docsLink: {
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 10, gap: 6 },
  productTile: {
    height: 96,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productImg: { width: '100%', height: '100%' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  aiChip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  askBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 6,
    paddingLeft: 14,
  },
  askInput: { flex: 1, fontFamily: 'Nunito_500Medium', fontSize: 15, color: colors.text, minWidth: 0 },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  premium: {
    backgroundColor: colors.ink,
    borderRadius: 28,
    padding: 20,
    gap: 14,
    overflow: 'hidden',
  },
  premiumGlow1: {
    position: 'absolute',
    right: -40,
    top: -50,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(245,194,91,0.22)',
  },
  premiumGlow2: {
    position: 'absolute',
    left: -30,
    bottom: -60,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(143,194,187,0.18)',
  },
  premiumTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  crownCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(245,194,91,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumTag: { backgroundColor: colors.gold, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  premiumChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  premiumChip: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  premiumBtn: {
    backgroundColor: colors.gold,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcome: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    gap: 10,
  },
  welcomeIcon: {
    width: 80,
    height: 80,
    borderRadius: 26,
    backgroundColor: '#FFE4C4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    height: 50,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    marginTop: 6,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
