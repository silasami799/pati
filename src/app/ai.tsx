import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ageText } from '../age';
import { useAuth } from '../AuthProvider';
import { colors } from '../colors';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../config';
import Icon from '../icons';
import { getPets } from '../db';
import { useSelectedPetId } from '../petStore';
import { openScreen } from '../screens';
import { T } from '../ui';

type Msg = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = ['Bugün az yedi, normal mi?', 'Tüy dökümü arttı', 'Aşı takvimi nasıl olmalı?'];

export default function Ai() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const { session } = useAuth();
  const selectedId = useSelectedPetId();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [quota, setQuota] = useState<{ limit: number; remaining: number; premium: boolean } | null>(null);
  const scroller = useRef<ScrollView>(null);
  const messagesRef = useRef<Msg[]>([]);
  messagesRef.current = messages;

  const pets = getPets();
  const pet = pets.find((p) => p.id === selectedId) ?? pets[0] ?? null;

  const callAi = (payload: object) =>
    fetch(SUPABASE_URL + '/functions/v1/dostigo-ai', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + (session ? session.access_token : ''),
      },
      body: JSON.stringify(payload),
    });

  // Kalan soru hakkını sunucudan al (hak tüketmez)
  useFocusEffect(
    useCallback(() => {
      if (!session) return;
      callAi({ status: true })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && typeof d.remaining === 'number') {
            setQuota({ limit: d.limit, remaining: d.remaining, premium: !!d.premium });
          }
        })
        .catch(() => {});
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session])
  );

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    if (!session) return;
    if (quota && quota.remaining <= 0) return;
    const next: Msg[] = [...messagesRef.current, { role: 'user', content: q }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const res = await callAi({
        messages: next.slice(-10),
        pet: pet
          ? { name: pet.name, type: pet.type, breed: pet.breed, gender: pet.gender, age: ageText(pet.birthDate) }
          : null,
      });
      if (res.status === 429) {
        setQuota({ limit: quota ? quota.limit : 0, remaining: 0, premium: quota ? quota.premium : false });
        setMessages([
          ...next,
          { role: 'assistant', content: 'Bugünkü soru hakkın doldu. Yarın yenilenir; Premium ile günlük hakkın artar.' },
        ]);
        setBusy(false);
        return;
      }
      if (!res.ok) {
        console.log('DostiGo AI hatasi:', res.status, await res.text());
        throw new Error('HTTP ' + res.status);
      }
      const data = (await res.json()) as { reply?: string; limit?: number; remaining?: number; premium?: boolean };
      if (typeof data.remaining === 'number') {
        setQuota({ limit: data.limit ?? 0, remaining: data.remaining, premium: !!data.premium });
      }
      setMessages([...next, { role: 'assistant', content: data.reply ?? 'Yanıt alınamadı.' }]);
    } catch (e) {
      setMessages([
        ...next,
        { role: 'assistant', content: 'Şu an yanıt veremiyorum. Biraz sonra tekrar dener misin?' },
      ]);
    }
    setBusy(false);
  };

  // Ana sayfadaki kutudan gelen soru
  useEffect(() => {
    if (params.q && session) {
      const q = String(params.q);
      router.setParams({ q: '' });
      send(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.q, session]);

  useEffect(() => {
    setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 50);
  }, [messages, busy]);

  if (!session) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.gate}>
          <View style={s.iconBox}>
            <Icon name="sparkle" size={28} color={colors.purple} />
          </View>
          <T style={s.title}>DostiGo AI</T>
          <T style={s.gateText}>Asistanı kullanmak için giriş yapman gerekiyor.</T>
          <Pressable style={s.loginBtn} onPress={() => openScreen('login')}>
            <T style={s.loginText}>Giriş yap / Kayıt ol</T>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <View style={s.head}>
          <View style={s.iconBoxSmall}>
            <Icon name="sparkle" size={20} color={colors.purple} />
          </View>
          <View>
            <T style={{ fontSize: 19, fontWeight: '900' }}>DostiGo AI</T>
            <T style={{ fontSize: 13, color: '#4F4870' }}>
              {pet ? pet.name + ' için bakım, beslenme, davranış' : 'Bakım, beslenme, davranış'}
            </T>
          </View>
        </View>

        {quota ? (
          <View style={s.quotaRow}>
            <T style={{ fontSize: 13, fontWeight: '800', color: '#4F4870' }}>
              Bugün kalan hak: {quota.remaining}/{quota.limit}
            </T>
            {!quota.premium ? (
              <Pressable onPress={() => openScreen('premium')}>
                <T style={{ fontSize: 13, fontWeight: '800', color: colors.purple }}>Premium ile artır</T>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <ScrollView ref={scroller} contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
          {messages.length === 0 ? (
            <View style={{ gap: 8 }}>
              <T style={s.muted}>Bir soru seç ya da kendin yaz:</T>
              {SUGGESTIONS.map((q) => (
                <Pressable key={q} style={s.suggest} onPress={() => send(q)}>
                  <T style={{ fontSize: 14, fontWeight: '700', color: '#3E3470' }}>{q}</T>
                </Pressable>
              ))}
            </View>
          ) : null}
          {messages.map((m, i) => (
            <View key={i} style={[s.bubble, m.role === 'user' ? s.mine : s.theirs]}>
              <T style={{ fontSize: 15, color: m.role === 'user' ? '#FFFFFF' : colors.text }}>{m.content}</T>
            </View>
          ))}
          {busy ? <ActivityIndicator color={colors.purple} style={{ alignSelf: 'flex-start' }} /> : null}
          <T style={s.disclaimer}>
            Yanıtlar genel bilgidir, veteriner muayenesinin yerini tutmaz. Acil durumda veterinere git.
          </T>
        </ScrollView>

        <View style={s.askBox}>
          <TextInput
            style={s.askInput}
            placeholder={pet ? pet.name + ' hakkında bir şey sor…' : 'Bir şey sor…'}
            placeholderTextColor="#8A8696"
            value={input}
            onChangeText={setInput}
            maxLength={500}
            onSubmitEditing={() => send(input)}
            returnKeyType="send"
          />
          <Pressable style={s.sendBtn} onPress={() => send(input)} accessibilityLabel="Gönder">
            <Icon name="send" size={18} color="#FFFFFF" stroke={2.2} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  gate: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 },
  iconBox: { width: 56, height: 56, borderRadius: 18, backgroundColor: colors.lilac, alignItems: 'center', justifyContent: 'center' },
  iconBoxSmall: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '900' },
  gateText: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  loginBtn: { height: 50, borderRadius: 16, backgroundColor: colors.purple, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  loginText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.lilac, margin: 18, marginBottom: 0, padding: 14, borderRadius: 24 },
  list: { padding: 18, gap: 10 },
  quotaRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 10 },
  muted: { fontSize: 13, color: colors.textMuted },
  suggest: { backgroundColor: colors.lilac, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 12 },
  bubble: { maxWidth: '85%', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.purple },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF' },
  disclaimer: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 8 },
  askBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 6, paddingLeft: 14, marginHorizontal: 18, marginBottom: 8 },
  askInput: { flex: 1, fontFamily: 'Nunito_500Medium', fontSize: 15, color: colors.text, minWidth: 0 },
  sendBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.purple, alignItems: 'center', justifyContent: 'center' },
});
