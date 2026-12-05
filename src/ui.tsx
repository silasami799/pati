import { StyleSheet, Text, type TextProps } from 'react-native';

// Nunito yazı tipi: her kalınlık ayrı bir font ailesi olduğu için fontWeight'i aileye çeviriyoruz.
const FAMILY: Record<string, string> = {
  '500': 'Nunito_500Medium',
  '600': 'Nunito_600SemiBold',
  '700': 'Nunito_700Bold',
  '800': 'Nunito_800ExtraBold',
  '900': 'Nunito_900Black',
};

export function fontFor(weight?: string | number): string {
  let w = String(weight ?? '500');
  if (w === 'bold') w = '700';
  if (w === 'normal') w = '500';
  if (FAMILY[w]) return FAMILY[w];
  const n = Number(w);
  if (n >= 900) return FAMILY['900'];
  if (n >= 800) return FAMILY['800'];
  if (n >= 700) return FAMILY['700'];
  if (n >= 600) return FAMILY['600'];
  return FAMILY['500'];
}

export function T({ style, ...rest }: TextProps) {
  const flat = StyleSheet.flatten(style) || {};
  return (
    <Text
      {...rest}
      style={[{ color: '#2B2A28' }, flat, { fontFamily: fontFor(flat.fontWeight), fontWeight: undefined }]}
    />
  );
}
