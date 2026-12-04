import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../colors';
import { setPetPhoto } from '../db';
import PetAvatar from './PetAvatar';

export default function PetPhotoPicker({
  petId,
  initialPhoto,
}: {
  petId: number;
  initialPhoto: string | null;
}) {
  const [photo, setPhoto] = useState<string | null>(initialPhoto);

  const save = (value: string | null) => {
    setPetPhoto(petId, value);
    setPhoto(value);
  };

  const handleResult = (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return;
    const b64 = result.assets[0]?.base64;
    if (!b64) {
      Alert.alert('Fotoğraf alınamadı', 'Lütfen tekrar dene.');
      return;
    }
    save(b64);
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3,
        base64: true,
      });
      handleResult(result);
    } catch (e) {
      Alert.alert('Galeri açılamadı', 'Lütfen tekrar dene.');
    }
  };

  const takePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Kamera izni verilmedi', 'Telefon ayarlarından izin ver.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3,
        base64: true,
      });
      handleResult(result);
    } catch (e) {
      Alert.alert('Kamera açılamadı', 'Lütfen tekrar dene.');
    }
  };

  const removePhoto = () => {
    Alert.alert('Fotoğraf kaldırılsın mı?', '', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Kaldır', style: 'destructive', onPress: () => save(null) },
    ]);
  };

  return (
    <View style={s.row}>
      <PetAvatar photo={photo} size={96} />
      <View style={s.buttons}>
        <Pressable style={s.btn} onPress={pickFromGallery}>
          <Text style={s.btnText}>🖼 Galeriden seç</Text>
        </Pressable>
        <Pressable style={s.btn} onPress={takePhoto}>
          <Text style={s.btnText}>📷 Fotoğraf çek</Text>
        </Pressable>
        {photo ? (
          <Pressable onPress={removePhoto}>
            <Text style={s.remove}>Fotoğrafı kaldır</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 12,
  },
  buttons: { gap: 8, alignItems: 'flex-start' },
  btn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  btnText: { color: colors.primary },
  remove: { color: colors.danger, fontSize: 13 },
});