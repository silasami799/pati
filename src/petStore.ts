import { useSyncExternalStore } from 'react';

// Hangi dostun seçili olduğunu ekranlar arasında paylaşır.
let selectedId: number | null = null;
const listeners = new Set<() => void>();

export function setSelectedPetId(id: number | null) {
  selectedId = id;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useSelectedPetId(): number | null {
  return useSyncExternalStore(subscribe, () => selectedId);
}

// Türkçe iyelik eki: Misket -> Misket'in, Pamuk -> Pamuk'un, Luna -> Luna'nın
export function possessive(name: string): string {
  const vowels = 'aıoueiöü';
  const lower = name.toLocaleLowerCase('tr');
  let last = '';
  for (let i = lower.length - 1; i >= 0; i--) {
    if (vowels.indexOf(lower[i]) >= 0) {
      last = lower[i];
      break;
    }
  }
  let suffix = 'in';
  if (last === 'a' || last === 'ı') suffix = 'ın';
  else if (last === 'o' || last === 'u') suffix = 'un';
  else if (last === 'ö' || last === 'ü') suffix = 'ün';
  const endsWithVowel = vowels.indexOf(lower[lower.length - 1]) >= 0;
  return name + "'" + (endsWithVowel ? 'n' : '') + suffix;
}
