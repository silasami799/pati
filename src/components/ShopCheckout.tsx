import { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, KeyboardTypeOptions, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { colors, radius } from '../colors';
import { LEGAL_TITLES, LegalKey } from '../legal';
import { startPayment } from '../shop/payment';
import { Address, clearCart, saveAddress, useShop } from '../shop/shopStore';
import { Totals } from './ShopCart';
import ShopLegal from './ShopLegal';

const FIELDS: { key: keyof Address; label: string; keyboard?: KeyboardTypeOptions; multiline?: boolean }[] = [
  { key: 'fullName', label: 'Ad soyad' },
  { key: 'phone', label: 'Telefon (05xx xxx xx xx)', keyboard: 'phone-pad' },
  { key: 'email', label: 'E-posta', keyboard: 'email-address' },
  { key: 'city', label: 'İl' },
  { key: 'district', label: 'İlçe' },
  { key: 'line', label: 'Açık adres (mahalle, sokak, no, daire)', multiline: true },
];

function validate(a: Address): string | null {
  if (!a.fullName.trim()) return 'Ad soyad yaz.';
  if (a.phone.replace(/\D/g, '').length < 10) return 'Telefon numarasını eksiksiz yaz.';
  if (!/^\S+@\S+\.\S+$/.test(a.email.trim())) return 'Geçerli bir e-posta yaz.';
  if (!a.city.trim() || !a.district.trim()) return 'İl ve ilçeyi yaz.';
  if (a.line.trim().length < 10) return 'Açık adresi biraz daha ayrıntılı yaz.';
  return null;
}

export default function ShopCheckout({
  onDone,
}: {
  onDone: (kind: 'demo' | 'paid') => void;
}) {
  const shop = useShop();
  const [form, setForm] = useState<Address>(shop.address);
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [legal, setLegal] = useState<LegalKey | null>(null);

  const set = (key: keyof Address, value: string) => setForm({ ...form, [key]: value });

  const pay = async () => {
    const problem = validate(form);
    if (problem) {
      Alert.alert('Eksik bilgi', problem);
      return;
    }
    if (!accepted) {
      Alert.alert(
        'Onay gerekli',
        'Devam etmek için ön bilgilendirme formunu ve mesafeli satış sözleşmesini okuyup onaylaman gerekiyor.'
      );
      return;
    }
    saveAddress(form);
    setBusy(true);
    const result = await startPayment({
      items: shop.cart.map((l) => ({ id: l.product.id, qty: l.qty })),
      address: form,
    });
    setBusy(false);

    if (result.status === 'error') {
      Alert.alert('Ödeme başlatılamadı', 'Bağlantını kontrol edip tekrar dene.');
      return;
    }
    if (result.status === 'failed') {
      Alert.alert('Ödeme başarısız', 'Kartından çekim yapılmadı. Bilgileri kontrol edip tekrar dene.');
      return;
    }
    if (result.status === 'cancelled') {
      Alert.alert('Ödeme tamamlanmadı', 'Ödeme sayfası kapatıldı. İstersen tekrar deneyebilirsin.');
      return;
    }
    // Demo ya da başarılı ödeme: sepeti temizle, teşekkür ekranını göster
    clearCart();
    onDone(result.status);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.section}>📍 Teslimat adresi</Text>
        {FIELDS.map((f) => (
          <TextInput
            key={f.key}
            style={[s.input, f.multiline && s.multiline]}
            placeholder={f.label}
            placeholderTextColor={colors.secondary}
            value={form[f.key]}
            onChangeText={(v) => set(f.key, v)}
            keyboardType={f.keyboard}
            autoCapitalize={f.key === 'email' ? 'none' : 'words'}
            multiline={f.multiline}
          />
        ))}

        <Text style={s.section}>🧾 Sipariş özeti</Text>
        <View style={s.summary}>
          {shop.cart.map((l) => (
            <Text key={l.product.id} style={s.summaryLine} numberOfLines={1}>
              {l.qty} × {l.product.title}
            </Text>
          ))}
          <Totals />
        </View>

        <Pressable style={s.consentRow} onPress={() => setAccepted(!accepted)}>
          <View style={[s.box, accepted && s.boxOn]}>
            <Text style={s.boxMark}>{accepted ? '✓' : ''}</Text>
          </View>
          <Text style={s.consentText}>
            <Text style={s.link} onPress={() => setLegal('terms')}>
              {LEGAL_TITLES.terms}
            </Text>
            {"'ni okudum ve kabul ediyorum."}
          </Text>
        </Pressable>
        <View style={s.linkRow}>
          <Text style={s.link} onPress={() => setLegal('returns')}>
            {LEGAL_TITLES.returns}
          </Text>
          <Text style={s.dot}>•</Text>
          <Text style={s.link} onPress={() => setLegal('privacy')}>
            Gizlilik ve KVKK
          </Text>
        </View>

        <Text style={s.note}>
          Kart bilgilerini bir sonraki adımda iyzico'nun güvenli ödeme sayfasında gireceksin.
          Kart bilgin bu uygulamada saklanmaz.
        </Text>
      </ScrollView>

      <View style={s.bar}>
        <Pressable
          style={[s.payBtn, (busy || !accepted) && s.payBusy]}
          onPress={pay}
          disabled={busy}
        >
          <Text style={s.payText}>{busy ? 'Hazırlanıyor...' : 'Ödemeye geç'}</Text>
        </Pressable>
      </View>

      <Modal visible={legal !== null} animationType="slide" onRequestClose={() => setLegal(null)}>
        {legal ? <ShopLegal docKey={legal} onClose={() => setLegal(null)} /> : null}
      </Modal>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  section: { fontSize: 16, fontWeight: '700', color: colors.primary, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  summary: {
    gap: 8,
    padding: 14,
    borderRadius: radius.l,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryLine: { color: colors.text },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 6 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxOn: { backgroundColor: colors.primary },
  boxMark: { color: colors.onPrimary, fontWeight: '700' },
  consentText: { flex: 1, color: colors.text, lineHeight: 20 },
  link: { color: colors.primary, textDecorationLine: 'underline', fontWeight: '600' },
  linkRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', paddingLeft: 34 },
  dot: { color: colors.textMuted },
  note: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 4 },
  bar: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  payBtn: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: radius.m,
    alignItems: 'center',
  },
  payBusy: { opacity: 0.5 },
  payText: { color: colors.onPrimary, fontSize: 16, fontWeight: '700' },
});