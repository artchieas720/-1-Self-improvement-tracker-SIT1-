import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type Session } from '@supabase/supabase-js';
import { AppState } from 'react-native';

// Tylko publiczny klucz anon (I01). Klucz serwisowy żyje wyłącznie w sekretach Edge Function.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anonKey) {
  throw new Error(
    'Brak EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY – skopiuj .env.example do .env',
  );
}

// Twardy limit 10 s na każde żądanie (I04 kryt. 2). Przerwane żądanie wygląda jak brak sieci.
const fetchZLimitem: typeof fetch = (input, init) => {
  if (init?.signal) return fetch(input, init);
  const limit = new AbortController();
  setTimeout(() => limit.abort(), 10_000);
  return fetch(input, { ...init, signal: limit.signal });
};

// Ta sama nazwa, której biblioteka używa domyślnie; podana jawnie, bo czyta ją też zapisanaSesja.
const storageKey = `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;

export const supabase = createClient(url, anonKey, {
  global: { fetch: fetchZLimitem },
  auth: {
    // F02: AsyncStorage zamiast expo-secure-store (limit 2048 B za mały na JWT).
    storage: AsyncStorage,
    storageKey,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

/**
 * Sesja z pamięci telefonu, także z wygasłym tokenem (F02 kryt. 3). Biblioteka oddaje ją dopiero
 * po odświeżeniu tokenu, a bez sieci po ok. 25 s prób podaje null, choć sesja dalej jest zapisana.
 */
export async function zapisanaSesja(): Promise<Session | null> {
  try {
    const zapis = await AsyncStorage.getItem(storageKey);
    const sesja = zapis ? (JSON.parse(zapis) as Session) : null;
    return sesja?.user?.id ? sesja : null;
  } catch {
    return null; // uszkodzony zapis: zostaje zwykła droga przez onAuthStateChange
  }
}

// Odświeżanie tokenu tylko, gdy aplikacja jest na pierwszym planie (zalecenie Supabase dla RN).
AppState.addEventListener('change', (state) => {
  if (state === 'active') supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
