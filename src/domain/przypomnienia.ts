// Przypomnienia o celach (F18–F20, I03, NF10): co anulować, a co zaplanować, żeby system miał
// dokładnie jedno codzienne powiadomienie na każdy cel z godziną. Bez Expo – bibliotekę
// powiadomień zasłania interfejs INotificationService, więc testy podstawiają atrapę.

export const PREFIKS_PRZYPOMNIENIA = 'przypomnienie-';

/** Stały identyfikator celu: ponowne zaplanowanie zastępuje powiadomienie zamiast je dublować. */
export const idPrzypomnienia = (goalId: string) => `${PREFIKS_PRZYPOMNIENIA}${goalId}`;

/** Co i na którą godzinę zaplanowaliśmy. Bez zapamiętanej godziny nie dałoby się wykryć zmiany. */
export type Zaplanowane = { id: string; godzina: string; nazwa: string };

/** SWS: mapa goalId → notificationId (tu z godziną i nazwą), trzymana w AsyncStorage. */
export type MapaPrzypomnien = Record<string, Zaplanowane>;

export type Przypomnienie = Zaplanowane & { goalId: string };

/** Zgoda na powiadomienia: jest, można o nią poprosić (systemowe okno) albo trzeba iść do ustawień. */
export type Zgoda = 'jest' | 'mozna_zapytac' | 'brak';

export interface INotificationService {
  /** Identyfikatory przypomnień zaplanowanych teraz w systemie. */
  zaplanowane(): Promise<string[]>;
  zaplanuj(p: Przypomnienie): Promise<void>;
  anuluj(id: string): Promise<void>;
  anulujWszystkie(): Promise<void>;
  zgoda(): Promise<Zgoda>;
  poprosOZgode(): Promise<Zgoda>;
  /** Dotknięcie powiadomienia; zwraca funkcję wyrejestrowania. */
  poDotknieciu(gdy: () => void): () => void;
}

export interface IMagazynPrzypomnien {
  odczytaj(): Promise<MapaPrzypomnien>;
  zapisz(mapa: MapaPrzypomnien): Promise<void>;
}

export type CelDoPrzypomnienia = { goal_id: string; name: string; reminder_time: string | null };

export type PlanUzgodnienia = {
  anuluj: string[];
  zaplanuj: Przypomnienie[];
  /** Przypomnienia bez zmian. Nowe dopisujemy do mapy dopiero po udanym zaplanowaniu. */
  zostaja: MapaPrzypomnien;
};

/**
 * Uzgodnienie z listą celów (F18–F20): brakujące i zmienione planujemy od nowa, a anulujemy
 * zbędne – po usuniętym celu, po wyłączonej godzinie i każde nasze powiadomienie, którego nie
 * ma w mapie (np. po wyczyszczeniu danych aplikacji). Zmieniona godzina albo nazwa to najpierw
 * anulowanie, potem nowe zaplanowanie, więc zostaje dokładnie jedno powiadomienie celu.
 */
export function planUzgodnienia(
  cele: readonly CelDoPrzypomnienia[],
  mapa: MapaPrzypomnien,
  wSystemie: readonly string[],
): PlanUzgodnienia {
  const system = new Set(wSystemie.filter((id) => id.startsWith(PREFIKS_PRZYPOMNIENIA)));
  const chciane: Przypomnienie[] = cele.flatMap((c) =>
    c.reminder_time
      ? [
          {
            goalId: c.goal_id,
            id: idPrzypomnienia(c.goal_id),
            godzina: c.reminder_time.slice(0, 5),
            nazwa: c.name,
          },
        ]
      : [],
  );
  const bezZmian = (p: Przypomnienie) => {
    const m = mapa[p.goalId];
    return (
      !!m && m.id === p.id && m.godzina === p.godzina && m.nazwa === p.nazwa && system.has(p.id)
    );
  };
  const zostaja = chciane.filter(bezZmian);
  const zostajaId = new Set(zostaja.map((p) => p.id));
  const doAnulowania = new Set([...system, ...Object.values(mapa).map((m) => m.id)]);
  return {
    anuluj: [...doAnulowania].filter((id) => !zostajaId.has(id)),
    zaplanuj: chciane.filter((p) => !bezZmian(p)),
    zostaja: Object.fromEntries(
      zostaja.map(({ goalId, id, godzina, nazwa }) => [goalId, { id, godzina, nazwa }]),
    ),
  };
}

/** „07:30” → { hour: 7, minute: 30 } do wyzwalacza codziennego. */
export function godzinaIMinuta(godzina: string) {
  const [hour, minute] = godzina.split(':').map(Number);
  return { hour, minute };
}
