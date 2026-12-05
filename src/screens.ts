import { useSyncExternalStore } from 'react';

// Ayrı sayfalar (belgeler, randevu, premium, giriş) tam ekran pencere olarak açılır.
export type ScreenName = 'documents' | 'mydocs' | 'appointment' | 'premium' | 'privacy' | 'login';

let current: ScreenName | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function openScreen(name: ScreenName) {
  current = name;
  emit();
}

export function closeScreen() {
  current = null;
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useScreen(): ScreenName | null {
  return useSyncExternalStore(subscribe, () => current);
}
