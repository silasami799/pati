import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ageText } from '../age';
import { useAuth } from '../AuthProvider';
import { colors } from '../colors';
import PetAvatar from '../components/PetAvatar';
import { Pet, deletePet, getCareItems, getPets } from '../db';
import { cancelCareReminders, cancelFoodReminders } from '../notifications';
import { setSelectedPetId } from '../petStore';
import { FREE_AI_PER_DAY, PREMIUM_AI_PER_DAY, usePlan } from '../premium';
import { deleteAccountOnServer, exportMyData } from '../account';
import { openScreen } from '../screens';
import { T } from '../ui';

export default function Profile() {
  const router = useRouter();
  const { user, session, signOut } = useAuth();
  const plan = usePlan();
  const [pets, setPets] = useState<Pet[]>(getPets());

  useFocusEffect(
    useCallback(() => {
      setPets(getPets());
    }, [])
  );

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
          setSelectedPetId(null);
          setPets(getPets());
        },
      },
    ]);
  };

  const onDeleteAccount = () => {
    Alert.alert(
      'Hesabın silinsin mi?',
      'Hesabın ve plan bilgilerin kalıcı olarak silinir. Telefondaki dostların ve belgelerin silinmez. Sipariş kayıtları yasal saklama süresince tutulur.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Hesabı sil',
          style: 'destructive',
          onPress: async () => {
            const ok = session ? await deleteAccountOnServer(session.access_token) : false;
            if (ok) {
              await signOut();
              Alert.alert('Hesabın silindi');
            } else {
              Alert.alert('Hesap silinemedi', 'Lütfen biraz sonra tekrar dene.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <ScrollView contentContainerStyle={s.content}>
        <T style={s.title}>Profil</T>

        <View style={s.card}>
          <T style={s.cardTitle}>Hesap</T>
          {user ? (
            <>
              <T style={s.muted}>{user.email}</T>
              <View style={[s.planPill, { backgroundColor: plan.premium ? colors.gold : colors.sand }]}>
                <T style={{ fontSize: 13, fontWeight: '900', color: plan.premium ? colors.ink : colors.text }}>
                  {plan.premium ? 'Premium' : 'Ücretsiz plan'}
                </T>
              </View>
              <T style={s.muted}>
                Günlük AI sorusu: {plan.premium ? PREMIUM_AI_PER_DAY : FREE_AI_PER_DAY}
              </T>
              <Pressable style={s.btn} onPress={() => openScreen('premium')}>
                <T style={s.btnText}>{plan.premium ? 'Premium bilgileri' : 'Premium avantajları'}</T>
              </Pressable>
              <Pressable style={s.btnGhost} onPress={() => signOut()}>
                <T style={s.btnGhostText}>Çıkış yap</T>
              </Pressable>
              <Pressable style={s.btnGhost} onPress={onDeleteAccount}>
                <T style={[s.btnGhostText, { color: colors.danger }]}>Hesabımı sil</T>
              </Pressable>
            </>
          ) : (
            <>
              <T style={s.muted}>Giriş yapmadan da uygulamayı kullanabilirsin.</T>
              <Pressable style={s.btn} onPress={() => openScreen('login')}>
                <T style={s.btnText}>Giriş yap / Kayıt ol</T>
              </Pressable>
            </>
          )}
        </View>

        <View style={s.card}>
          <T style={s.cardTitle}>Dostlarım</T>
          {pets.length === 0 ? <T style={s.muted}>Henüz dost eklemedin.</T> : null}
          {pets.map((p) => {
            const info = [p.type, p.breed, ageText(p.birthDate)].filter(Boolean).join(' · ');
            return (
              <Pressable
                key={p.id}
                style={s.petRow}
                onPress={() => {
                  setSelectedPetId(p.id);
                  router.navigate('/');
                }}
                onLongPress={() => onDelete(p)}
              >
                <PetAvatar photo={p.photo} size={48} />
                <View style={{ flex: 1 }}>
                  <T style={s.petName}>{p.name}</T>
                  <T style={s.muted}>{info}</T>
                </View>
              </Pressable>
            );
          })}
          {pets.length > 0 ? <T style={s.hint}>Silmek için dostuna uzun bas</T> : null}
        </View>

        <View style={s.card}>
          <T style={s.cardTitle}>Gizlilik ve veriler</T>
          <Pressable style={s.btnGhost} onPress={() => openScreen('privacy')}>
            <T style={s.btnGhostText}>Gizlilik politikası</T>
          </Pressable>
          <Pressable style={s.btnGhost} onPress={() => exportMyData()}>
            <T style={s.btnGhostText}>Verilerimi dışa aktar</T>
          </Pressable>
        </View>

        <T style={s.version}>DostiGo 1.0.0</T>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 18, gap: 16 },
  title: { fontSize: 30, fontWeight: '900', color: colors.primary },
  card: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 18, gap: 10 },
  cardTitle: { fontSize: 19, fontWeight: '900' },
  muted: { fontSize: 14, color: colors.textMuted },
  btn: { height: 50, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  planPill: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  btnGhost: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnGhostText: { fontSize: 15, fontWeight: '800' },
  petRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  petName: { fontSize: 17, fontWeight: '800' },
  hint: { fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
  version: { textAlign: 'center', fontSize: 12, color: colors.textMuted },
});
