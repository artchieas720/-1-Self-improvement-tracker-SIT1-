import { router } from 'expo-router';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';

import { magazynPrzypomnien, uslugaPowiadomien } from '@/data/powiadomienia';
import type { CelDoPrzypomnienia, Zgoda } from '@/domain/przypomnienia';
import { kolejka, uzgodnij, wyczysc } from '@/logic/przypomnienia';
import { useSession } from '@/logic/SessionContext';
import { usePostep } from '@/logic/usePostep';

type Stan = {
  /** null, dopóki nie odczytano zgody z systemu. */
  zgoda: Zgoda | null;
  /** Cele, których przypomnień nie udało się zaplanować mimo ponowień. */
  nieudane: string[];
  /** Systemowe pytanie o zgodę – tylko przy zapisie celu z godziną, nigdy przy starcie (F18). */
  poprosOZgode: () => Promise<Zgoda | null>;
  otworzUstawienia: () => void;
  ponow: () => void;
};

const PrzypomnieniaContext = createContext<Stan>({
  zgoda: null,
  nieudane: [],
  poprosOZgode: async () => null,
  otworzUstawienia: () => undefined,
  ponow: () => undefined,
});

const wKolejce = kolejka();

// Lokalne powiadomienia są tylko w aplikacji na telefon; w przeglądarce (expo start --web) ich nie ma.
const WSPIERANE = Platform.OS !== 'web';

/**
 * Przypomnienia o celach (F18–F20, I03). Po każdej zmianie nazw lub godzin w danych z usePostep
 * (start, logowanie, dodanie, edycja, usunięcie) i po włączeniu zgody uzgadnia powiadomienia
 * z celami. Wylogowanie i usunięcie konta kasują wszystkie. Wywołania idą po kolei, więc nic się nie dubluje.
 */
export function PrzypomnieniaProvider({ children }: { children: ReactNode }) {
  const { session, loading } = useSession();
  const { postep } = usePostep();
  const [zgoda, setZgoda] = useState<Zgoda | null>(null);
  const [nieudane, setNieudane] = useState<string[]>([]);
  const [proba, setProba] = useState(0);

  // Tylko to, co trafia do powiadomień: zaliczenie celu niczego nie przestawia.
  const klucz = postep
    ? JSON.stringify(postep.cele.map((c) => [c.goal_id, c.name, c.reminder_time]))
    : null;

  // Bez zgody iOS ignoruje planowanie i anulowanie, a po jej włączeniu przywraca starą listę.
  // Dlatego uzgadniamy dopiero ze zgodą: mapa nie zapisze wtedy zmian, których system nie przyjął.
  useEffect(() => {
    if (!WSPIERANE || !klucz || zgoda !== 'jest') return;
    const cele = (JSON.parse(klucz) as [string, string, string | null][]).map(
      ([goal_id, name, reminder_time]): CelDoPrzypomnienia => ({ goal_id, name, reminder_time }),
    );
    void wKolejce(() => uzgodnij(cele, uslugaPowiadomien, magazynPrzypomnien)).then((w) =>
      setNieudane(w.nieudane),
    );
  }, [klucz, proba, zgoda]);

  useEffect(() => {
    if (!WSPIERANE || loading || session) return;
    void wKolejce(() => wyczysc(uslugaPowiadomien, magazynPrzypomnien)).then(
      () => setNieudane([]),
      () => undefined,
    );
  }, [loading, session, zgoda]); // `zgoda`: przypomnienia przywrócone po wylogowaniu też kasujemy

  // Zgoda przy starcie i po powrocie z ustawień telefonu; samo odczytanie o nic nie pyta.
  useEffect(() => {
    if (!WSPIERANE) return;
    const sprawdz = () => void uslugaPowiadomien.zgoda().then(setZgoda, () => setZgoda(null));
    sprawdz();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && sprawdz());
    return () => sub.remove();
  }, []);

  // F19: dotknięcie powiadomienia otwiera Start; bez przycisków akcji w powiadomieniu.
  useEffect(
    () => (WSPIERANE ? uslugaPowiadomien.poDotknieciu(() => router.navigate('/')) : undefined),
    [],
  );

  const stan: Stan = {
    zgoda,
    nieudane: session ? nieudane : [],
    poprosOZgode: async () => {
      const z = await uslugaPowiadomien.poprosOZgode().catch(() => null);
      if (z) setZgoda(z);
      return z;
    },
    otworzUstawienia: () => void Linking.openSettings(),
    ponow: () => setProba((p) => p + 1),
  };
  return <PrzypomnieniaContext.Provider value={stan}>{children}</PrzypomnieniaContext.Provider>;
}

export const usePrzypomnienia = () => useContext(PrzypomnieniaContext);
