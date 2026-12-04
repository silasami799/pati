import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../colors';

export default function PetAvatar({
  photo,
  size = 56,
}: {
  photo: string | null;
  size?: number;
}) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (photo) {
    return (
      <Image
        source={{ uri: 'data:image/jpeg;base64,' + photo }}
        style={[s.img, box]}
      />
    );
  }
  return (
    <View style={[s.empty, box]}>
      <Text style={{ fontSize: size * 0.5 }}>🐾</Text>
    </View>
  );
}

const s = StyleSheet.create({
  img: {
    backgroundColor: colors.border,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  empty: {
    backgroundColor: colors.border,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});