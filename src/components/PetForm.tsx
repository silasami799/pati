import { useState } from 'react';
import {
    Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ageText } from '../age';
import { colors, radius } from '../colors';
import { Pet, PetInput } from '../db';
import {
    GENDERS, TYPES, breedsFor, fieldsFor, parseExtras, traitsFor,
} from '../petOptions';
import BreedPicker from './BreedPicker';

export default function PetForm({
  initial,
  title,
  submitLabel,
  onSave,
  onCancel,
}: {
  initial?: Pet | null;
  title: string;
  submitLabel: string;
  onSave: (values: PetInput) => void;
  onCancel: () => void;
}) {
  const initType = initial?.type ?? 'Kedi';
  const initBreed = initial?.breed ?? '';

  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState(initType);
  const [breed, setBreed] = useState(initBreed);
  // Listede olmayan (elle yazılmış) cins mi?
  const [custom, setCustom] = useState(
    initType === 'Diğer' ||
      (initBreed !== '' && !breedsFor(initType).includes(initBreed))
  );
  const [gender, setGender] = useState(initial?.gender ?? '');
  const [traits, setTraits] = useState<string[]>(
    initial?.traits ? initial.traits.split(',') : []
  );
  const [birth, setBirth] = useState(initial?.birthDate ?? '');
  const [extras, setExtras] = useState<Record<string, string>>(
    parseExtras(initial?.extras ?? null)
  );
  const [pickerOpen, setPickerOpen] = useState(false);

  // Tür değişince eski türe özgü seçimleri temizle
  const changeType = (t: string) => {
    if (t === type) return;
    setType(t);
    setBreed('');
    setCustom(t === 'Diğer');
    const allowedTraits = traitsFor(t);
    setTraits(traits.filter((x) => allowedTraits.includes(x)));
    const allowedKeys = fieldsFor(t).map((f) => f.key);
    const kept: Record<string, string> = {};
    for (const k of Object.keys(extras)) {
      if (allowedKeys.includes(k)) kept[k] = extras[k];
    }
    setExtras(kept);
  };

  const toggleTrait = (t: string) => {
    setTraits(traits.includes(t) ? traits.filter((x) => x !== t) : [...traits, t]);
  };

  const setExtra = (key: string, value: string) => {
    setExtras({ ...extras, [key]: value });
  };

  const onSubmit = () => {
    if (!name.trim()) {
      Alert.alert('Lütfen bir isim yaz');
      return;
    }
    if (birth.trim() && !ageText(birth)) {
      Alert.alert(
        'Doğum tarihini GG.AA.YYYY biçiminde yaz',
        'Örnek: 15.03.2023 (geçerli bir tarih olmalı, gelecek tarih olamaz)'
      );
      return;
    }
    const clean: Record<string, string> = {};
    for (const f of fieldsFor(type)) {
      const v = (extras[f.key] ?? '').trim();
      if (v) clean[f.key] = v;
    }
    onSave({
      name: name.trim(),
      type,
      birthDate: birth.trim() || null,
      breed: breed.trim() || null,
      gender: gender || null,
      traits: traits.length > 0 ? traits.join(',') : null,
      extras: Object.keys(clean).length > 0 ? JSON.stringify(clean) : null,
    });
  };

  const manualBreed = type === 'Diğer' || custom;

  return (
        <SafeAreaView style={s.container}>
      <View style={s.topBar}>
        <Pressable onPress={onCancel} hitSlop={12}>
          <Text style={s.back}>← Geri</Text>
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={s.title}>{title}</Text>
        <View style={s.titleAccent} />

        <Text style={s.label}>Adı</Text>
        <TextInput
          style={s.input}
          placeholder="Hayvanın adı"
          placeholderTextColor={colors.secondary}
          value={name}
          onChangeText={setName}
        />

        <Text style={s.label}>Türü</Text>
        <View style={s.rowWrap}>
          {TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => changeType(t)}
              style={[s.chip, type === t && s.chipActive]}
            >
              <Text style={type === t ? s.chipTextActive : s.chipText}>{t}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.label}>Cins</Text>
        {manualBreed ? (
          <View style={s.block}>
            <TextInput
              style={s.input}
              placeholder="Cinsi elle yaz (isteğe bağlı)"
              placeholderTextColor={colors.secondary}
              value={breed}
              onChangeText={setBreed}
            />
            {type !== 'Diğer' ? (
              <Pressable
                onPress={() => {
                  setCustom(false);
                  setBreed('');
                }}
              >
                <Text style={s.link}>Listeden seç</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={s.block}>
            <Pressable style={s.select} onPress={() => setPickerOpen(true)}>
              <Text style={breed ? s.selectText : s.selectPlaceholder}>
                {breed || 'Cins seç (isteğe bağlı)'}
              </Text>
              <Text style={s.chev}>›</Text>
            </Pressable>
            {breed ? (
              <Pressable onPress={() => setBreed('')}>
                <Text style={s.link}>Seçimi temizle</Text>
              </Pressable>
            ) : null}
          </View>
        )}

        <Text style={s.label}>Cinsiyet</Text>
        <View style={s.rowWrap}>
          {GENDERS.map((g) => (
            <Pressable
              key={g}
              onPress={() => setGender(gender === g ? '' : g)}
              style={[s.chip, gender === g && s.chipActive]}
            >
              <Text style={gender === g ? s.chipTextActive : s.chipText}>{g}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.label}>Huyu (birden fazla seçebilirsin)</Text>
        <View style={s.rowWrap}>
          {traitsFor(type).map((t) => (
            <Pressable
              key={t}
              onPress={() => toggleTrait(t)}
              style={[s.chip, traits.includes(t) && s.chipActive]}
            >
              <Text style={traits.includes(t) ? s.chipTextActive : s.chipText}>
                {t}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.label}>Doğum tarihi</Text>
        <TextInput
          style={s.input}
          placeholder="GG.AA.YYYY (isteğe bağlı)"
          placeholderTextColor={colors.secondary}
          value={birth}
          onChangeText={setBirth}
          keyboardType="numbers-and-punctuation"
        />

        {fieldsFor(type).map((f) => (
          <View key={f.key} style={s.block}>
            <Text style={s.label}>{f.key}</Text>
            {f.kind === 'choice' ? (
              <View style={s.rowWrap}>
                {(f.options ?? []).map((o) => {
                  const on = extras[f.key] === o;
                  return (
                    <Pressable
                      key={o}
                      onPress={() => setExtra(f.key, on ? '' : o)}
                      style={[s.chip, on && s.chipActive]}
                    >
                      <Text style={on ? s.chipTextActive : s.chipText}>{o}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <TextInput
                style={[s.input, f.multiline && s.multiline]}
                placeholder={f.placeholder}
                placeholderTextColor={colors.secondary}
                value={extras[f.key] ?? ''}
                onChangeText={(v) => setExtra(f.key, v)}
                multiline={f.multiline}
              />
            )}
          </View>
        ))}

        <Pressable style={s.button} onPress={onSubmit}>
          <Text style={s.buttonText}>{submitLabel}</Text>
        </Pressable>
        <Pressable onPress={onCancel}>
          <Text style={s.cancel}>Vazgeç</Text>
        </Pressable>
      </ScrollView>

      {type !== 'Diğer' ? (
        <BreedPicker
          visible={pickerOpen}
          title={type + ' cinsleri'}
          options={breedsFor(type)}
          selected={breed}
          onPick={(b) => {
            setBreed(b);
            setCustom(false);
            setPickerOpen(false);
          }}
          onCustom={() => {
            setBreed('');
            setCustom(true);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
    topBar: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  back: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  content: { padding: 16, gap: 10, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.primary },
  titleAccent: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent,
    marginTop: 6,
    marginBottom: 8,
  },
  label: { color: colors.textMuted, fontSize: 13, marginTop: 4 },
  block: { gap: 8 },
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
  select: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.m,
    padding: 12,
    backgroundColor: colors.surface,
  },
  selectText: { color: colors.text, fontSize: 16, flex: 1 },
  selectPlaceholder: { color: colors.secondary, fontSize: 16, flex: 1 },
  chev: { color: colors.primary, fontSize: 22 },
  link: { color: colors.primary, fontWeight: '600' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text },
  chipTextActive: { color: colors.onPrimary },
  button: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: radius.m,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '600' },
  cancel: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    padding: 8,
  },
});