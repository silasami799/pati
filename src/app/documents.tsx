import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  Alert, Image, Modal, Pressable, ScrollView, StyleSheet, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDate, todayISO } from '../age';
import { colors } from '../colors';
import Icon from '../icons';
import { Pet, PetDoc, addDoc, deleteDoc, getDocs, getPets } from '../db';
import { useSelectedPetId } from '../petStore';
import { closeScreen } from '../screens';
import { T } from '../ui';

const CATEGORIES = ['Tahlil', 'Reçete', 'Aşı kartı', 'Diğer'];

export default function Documents({ initialTab = 'upload' }: { initialTab?: 'upload' | 'list' }) {
  const selectedId = useSelectedPetId();
  const [pets] = useState<Pet[]>(getPets());
  const [docs, setDocs] = useState<PetDoc[]>([]);
  const [tab, setTab] = useState<'upload' | 'list'>(initialTab);
  const [category, setCategory] = useState('Tahlil');
  const [title, setTitle] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [filter, setFilter] = useState('Tümü');
  const [viewing, setViewing] = useState<PetDoc | null>(null);

  const pet = pets.find((p) => p.id === selectedId) ?? pets[0] ?? null;

  const reload = () => {
    setDocs(pet ? getDocs(pet.id) : []);
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pet?.id]);

  const fromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.5,
        base64: true,
      });
      if (!result.canceled) {
        const b64 = result.assets[0]?.base64;
        if (b64) setPicked(b64);
        else Alert.alert('Fotoğraf alınamadı', 'Lütfen tekrar dene.');
      }
    } catch (e) {
      Alert.alert('Galeri açılamadı', 'Lütfen tekrar dene.');
    }
  };

  const fromCamera = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Kamera izni verilmedi', 'Telefon ayarlarından izin ver.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ quality: 0.5, base64: true });
      if (!result.canceled) {
        const b64 = result.assets[0]?.base64;
        if (b64) setPicked(b64);
        else Alert.alert('Fotoğraf alınamadı', 'Lütfen tekrar dene.');
      }
    } catch (e) {
      Alert.alert('Kamera açılamadı', 'Lütfen tekrar dene.');
    }
  };

  const onSave = () => {
    if (!pet) return;
    if (!picked) {
      Alert.alert('Önce bir fotoğraf seç', 'Galeriden seç ya da kamerayla çek.');
      return;
    }
    addDoc(pet.id, title.trim() || category, category, picked, todayISO());
    setPicked(null);
    setTitle('');
    setFilter('Tümü');
    reload();
    setTab('list');
    Alert.alert('Belge kaydedildi', 'Belgelerim bölümünde görebilirsin.');
  };

  const onDelete = (d: PetDoc) => {
    Alert.alert('Silinsin mi?', d.title, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          deleteDoc(d.id);
          reload();
        },
      },
    ]);
  };

  if (!pet) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.pad}>
          <Pressable onPress={closeScreen}>
            <T style={s.back}>← Kapat</T>
          </Pressable>
          <T style={s.muted}>Belge eklemek için önce bir dost ekle.</T>
        </View>
      </SafeAreaView>
    );
  }

  const shown = filter === 'Tümü' ? docs : docs.filter((d) => d.category === filter);
  const countOf = (c: string) => (c === 'Tümü' ? docs.length : docs.filter((d) => d.category === c).length);

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <Pressable onPress={closeScreen}>
          <T style={s.back}>← Kapat</T>
        </Pressable>
        <T style={s.title}>{pet.name} · Belgeler</T>

        <View style={s.segment}>
          <Pressable style={[s.segBtn, tab === 'upload' && s.segOn]} onPress={() => setTab('upload')}>
            <T style={{ fontSize: 14, fontWeight: '800', color: tab === 'upload' ? '#FFFFFF' : colors.text }}>Belge yükle</T>
          </Pressable>
          <Pressable style={[s.segBtn, tab === 'list' && s.segOn]} onPress={() => setTab('list')}>
            <T style={{ fontSize: 14, fontWeight: '800', color: tab === 'list' ? '#FFFFFF' : colors.text }}>
              Belgelerim ({docs.length})
            </T>
          </Pressable>
        </View>

        {tab === 'upload' ? (
          <View style={s.card}>
            <T style={s.muted}>Tahlil, reçete ve aşı kartı fotoğraflarını sakla. Belgeler sadece bu telefonda durur.</T>
            <T style={s.label}>Kategori</T>
            <View style={s.chipsRow}>
              {CATEGORIES.map((c) => (
                <Pressable key={c} onPress={() => setCategory(c)} style={[s.chip, category === c && s.chipOn]}>
                  <T style={{ fontSize: 13, fontWeight: '800', color: category === c ? '#FFFFFF' : colors.text }}>{c}</T>
                </Pressable>
              ))}
            </View>
            <T style={s.label}>Başlık (isteğe bağlı)</T>
            <TextInput
              style={s.input}
              placeholder="Örn. Kan tahlili"
              placeholderTextColor="#8A8696"
              value={title}
              onChangeText={setTitle}
            />
            <T style={s.label}>Fotoğraf</T>
            {picked ? (
              <View style={{ gap: 8 }}>
                <Image
                  source={{ uri: 'data:image/jpeg;base64,' + picked }}
                  style={s.preview}
                  resizeMode="contain"
                />
                <Pressable onPress={() => setPicked(null)}>
                  <T style={{ fontSize: 13, fontWeight: '800', color: colors.danger, textAlign: 'center' }}>Fotoğrafı kaldır</T>
                </Pressable>
              </View>
            ) : (
              <View style={s.btnRow}>
                <Pressable style={[s.btn, { backgroundColor: colors.primary }]} onPress={fromGallery}>
                  <Icon name="upload" size={18} color="#FFFFFF" stroke={2.2} />
                  <T style={s.btnText}>Galeriden seç</T>
                </Pressable>
                <Pressable style={[s.btn, { backgroundColor: colors.ink }]} onPress={fromCamera}>
                  <T style={s.btnText}>Fotoğraf çek</T>
                </Pressable>
              </View>
            )}
            <Pressable style={[s.save, !picked && { opacity: 0.45 }]} onPress={onSave}>
              <T style={s.btnText}>Kaydet</T>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {['Tümü'].concat(CATEGORIES).map((c) => (
                <Pressable key={c} onPress={() => setFilter(c)} style={[s.chip, filter === c && s.chipOn]}>
                  <T style={{ fontSize: 13, fontWeight: '800', color: filter === c ? '#FFFFFF' : colors.text }}>
                    {c} ({countOf(c)})
                  </T>
                </Pressable>
              ))}
            </ScrollView>
            {shown.length === 0 ? (
              <View style={s.empty}>
                <T style={{ fontSize: 15, fontWeight: '800' }}>Henüz belge yok</T>
                <Pressable style={s.save} onPress={() => setTab('upload')}>
                  <T style={s.btnText}>Belge yükle</T>
                </Pressable>
              </View>
            ) : (
              shown.map((d) => (
                <View key={d.id} style={s.docRow}>
                  <Pressable style={s.docMain} onPress={() => setViewing(d)}>
                    <Image source={{ uri: 'data:image/jpeg;base64,' + d.photo }} style={s.thumb} />
                    <View style={{ flex: 1 }}>
                      <T style={{ fontSize: 16, fontWeight: '800' }}>{d.title}</T>
                      <T style={s.muted}>{d.category} · {formatDate(d.date)}</T>
                    </View>
                  </Pressable>
                  <Pressable style={s.delBtn} onPress={() => onDelete(d)} accessibilityLabel="Sil">
                    <T style={{ fontSize: 13, fontWeight: '800', color: colors.danger }}>Sil</T>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <Modal visible={viewing !== null} animationType="fade" onRequestClose={() => setViewing(null)}>
        <View style={s.viewer}>
          {viewing ? (
            <Image
              source={{ uri: 'data:image/jpeg;base64,' + viewing.photo }}
              style={s.viewerImg}
              resizeMode="contain"
            />
          ) : null}
          <Pressable style={s.closeBtn} onPress={() => setViewing(null)}>
            <T style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>Kapat</T>
          </Pressable>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  pad: { padding: 18, gap: 14 },
  back: { fontSize: 15, fontWeight: '800', color: colors.primary },
  title: { fontSize: 26, fontWeight: '900', color: colors.primary },
  muted: { fontSize: 13, color: colors.textMuted },
  label: { fontSize: 13, fontWeight: '800' },
  segment: { flexDirection: 'row', backgroundColor: colors.sand, borderRadius: 18, padding: 4, gap: 4 },
  segBtn: { flex: 1, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.primary },
  card: { backgroundColor: colors.mint, borderRadius: 24, padding: 16, gap: 10 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, height: 38, borderRadius: 19, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.primary },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    fontFamily: 'Nunito_500Medium',
    fontSize: 15,
    color: colors.text,
  },
  preview: { width: '100%', height: 220, borderRadius: 16, backgroundColor: '#FFFFFF' },
  btnRow: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, height: 48, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  save: { height: 50, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  empty: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, gap: 10, alignItems: 'stretch' },
  docRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 10, gap: 8 },
  docMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 64, height: 64, borderRadius: 12, backgroundColor: colors.border },
  delBtn: { paddingHorizontal: 12, height: 40, borderRadius: 12, backgroundColor: '#FDE3DD', alignItems: 'center', justifyContent: 'center' },
  viewer: { flex: 1, backgroundColor: '#000000', justifyContent: 'center' },
  viewerImg: { flex: 1 },
  closeBtn: { position: 'absolute', top: 54, right: 20, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14 },
});
