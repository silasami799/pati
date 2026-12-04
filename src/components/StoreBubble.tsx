import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import {
    Alert, Animated, Modal, Pressable, StyleSheet, Text, View,
} from 'react-native';
import { colors } from '../colors';
import { STORE_NAME, STORE_TAGLINE, STORE_URL } from '../config';

export default function StoreBubble() {
  const [open, setOpen] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;

  // Balon yavaşça büyüyüp küçülür
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  const goStore = async () => {
    setOpen(false);
    if (!STORE_URL) {
      Alert.alert(STORE_NAME + ' yakında açılıyor 🛍️', 'Çok yakında burada olacak.');
      return;
    }
    try {
      await WebBrowser.openBrowserAsync(STORE_URL);
    } catch (e) {
      Alert.alert('Mağaza şu an açılamadı', 'Lütfen daha sonra tekrar dene.');
    }
  };

  return (
    <>
      <Animated.View style={[s.bubbleWrap, { transform: [{ scale: pulse }] }]}>
        <Pressable style={s.bubble} onPress={() => setOpen(true)}>
          <Text style={s.bubbleIcon}>🛒</Text>
        </Pressable>
      </Animated.View>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={s.card} onPress={() => {}}>
            <View style={s.strip} />
            <View style={s.cardBody}>
              <Text style={s.cardEmoji}>🛍️</Text>
              <Text style={s.cardTitle}>{STORE_NAME}</Text>
              <Text style={s.cardText}>{STORE_TAGLINE}</Text>
              {!STORE_URL ? <Text style={s.soon}>Çok yakında açılıyor</Text> : null}
              <Pressable style={s.goBtn} onPress={goStore}>
                <Text style={s.goText}>Mağazaya git</Text>
              </Pressable>
              <Pressable onPress={() => setOpen(false)}>
                <Text style={s.close}>Kapat</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  bubbleWrap: { position: 'absolute', right: 16, bottom: 24 },
  bubble: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  bubbleIcon: { fontSize: 28 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(38,51,43,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.background,
    borderRadius: 24,
    overflow: 'hidden',
  },
  strip: { height: 10, backgroundColor: colors.accent },
  cardBody: { padding: 24, alignItems: 'center', gap: 8 },
  cardEmoji: { fontSize: 44 },
  cardTitle: { fontSize: 22, fontWeight: '800', color: colors.primary },
  cardText: { color: colors.textMuted, textAlign: 'center', marginBottom: 4 },
  soon: {
    color: colors.primary,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: colors.accent,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  goBtn: {
    marginTop: 8,
    alignSelf: 'stretch',
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  goText: { color: colors.onPrimary, fontSize: 16, fontWeight: '600' },
  close: { color: colors.textMuted, marginTop: 8 },
});