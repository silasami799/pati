import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { closeScreen } from '../screens';
import { useAuth } from '../AuthProvider';

const COLORS = {
  primary: '#344b3d',
  background: '#f7f5ef',
  accent: '#c78368',
  soft: '#8a9b83',
};

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const isSignUp = mode === 'signup';

  const goBack = () => closeScreen();

  const submit = async () => {
    setError(null);
    setInfo(null);

    if (!email.includes('@')) return setError('Geçerli bir e-posta gir.');
    if (password.length < 6) return setError('Şifre en az 6 karakter olmalı.');

    setBusy(true);
    if (isSignUp) {
      const res = await signUp(email, password);
      setBusy(false);
      if (res.error) return setError(res.error);
      if (res.needsConfirmation) {
        setMode('signin');
        return setInfo('Hesabın oluşturuldu. E-postana gelen bağlantıyla onayla, sonra giriş yap.');
      }
      return goBack();
    }

    const res = await signIn(email, password);
    setBusy(false);
    if (res.error) return setError(res.error);
    goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>{isSignUp ? 'Hesap oluştur' : 'Giriş yap'}</Text>
        <Text style={styles.subtitle}>
          Sipariş vermek, premium ve Pati Asistan için hesabına ihtiyacın var.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="E-posta"
          placeholderTextColor={COLORS.soft}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Şifre"
          placeholderTextColor={COLORS.soft}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
        />

        {error && <Text style={styles.error}>{error}</Text>}
        {info && <Text style={styles.info}>{info}</Text>}

        <Pressable
          style={[styles.button, busy && styles.buttonDisabled]}
          onPress={submit}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isSignUp ? 'Kayıt ol' : 'Giriş yap'}</Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => {
            setError(null);
            setInfo(null);
            setMode(isSignUp ? 'signin' : 'signup');
          }}
        >
          <Text style={styles.switch}>
            {isSignUp ? 'Zaten hesabın var mı? Giriş yap' : 'Hesabın yok mu? Kayıt ol'}
          </Text>
        </Pressable>

        <Pressable onPress={goBack}>
          <Text style={styles.skip}>Şimdi değil</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 24, paddingTop: 72, gap: 14 },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.primary },
  subtitle: { fontSize: 15, color: COLORS.soft, marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e3dfd3',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.primary,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  error: { color: '#b3402a', fontSize: 14 },
  info: { color: COLORS.primary, fontSize: 14 },
  switch: { color: COLORS.accent, textAlign: 'center', fontSize: 15, marginTop: 6 },
  skip: { color: COLORS.soft, textAlign: 'center', fontSize: 14, marginTop: 4 },
});
