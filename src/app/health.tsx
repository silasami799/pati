import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../colors';
import PetDetail from '../components/PetDetail';
import { Pet, getPets } from '../db';
import { useSelectedPetId } from '../petStore';
import { T } from '../ui';

// Sağlık sekmesi: seçili dostun tüm kayıtları (aşı, ilaç, randevu, mama, kilo)
export default function Health() {
  const router = useRouter();
  const selectedId = useSelectedPetId();
  const [pets, setPets] = useState<Pet[]>(getPets());
  const [tick, setTick] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setPets(getPets());
      setTick((t) => t + 1);
    }, [])
  );

  const pet = pets.find((p) => p.id === selectedId) ?? pets[0] ?? null;

  if (!pet) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.empty}>
          <T style={s.emptyTitle}>Henüz dost eklemedin</T>
          <T style={s.emptyText}>Önce Ana sayfadan bir dost ekle, sağlık kayıtları burada görünür.</T>
        </View>
      </SafeAreaView>
    );
  }

  return <PetDetail key={pet.id + '-' + tick} pet={pet} onBack={() => router.navigate('/')} />;
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '900' },
  emptyText: { fontSize: 14, color: colors.textMuted, textAlign: 'center' },
});
