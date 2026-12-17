// Okresy statystyk (F16, ekran 12): kalendarzowy tydzień od poniedziałku, miesiąc albo rok.
// Granice to doby (RRRR-MM-DD) liczone na UTC jak w doba.ts, więc zmiana czasu ich nie przesuwa.
import { type Doba, dodajDni } from './doba';

export type RodzajOkresu = 'tydzien' | 'miesiac' | 'rok';

export type Okres = { rodzaj: RodzajOkresu; od: Doba; do: Doba };

const czesci = (d: Doba) => d.split('-').map(Number) as [number, number, number];
const dobaZ = (r: number, m: number, d: number): Doba =>
  new Date(Date.UTC(r, m - 1, d)).toISOString().slice(0, 10);

/**
 * Okres zawierający `dzis`, cofnięty o `wstecz` okresów (0 = bieżący, 1 = poprzedni…).
 * Bieżący okres kończy się w przyszłości (np. w niedzielę), ale wpisów stamtąd jeszcze nie ma.
 */
export function okres(rodzaj: RodzajOkresu, dzis: Doba, wstecz = 0): Okres {
  const [r, m, d] = czesci(dzis);
  if (rodzaj === 'tydzien') {
    const odPoniedzialku = (new Date(Date.UTC(r, m - 1, d)).getUTCDay() + 6) % 7;
    const od = dodajDni(dzis, -odPoniedzialku - 7 * wstecz);
    return { rodzaj, od, do: dodajDni(od, 6) };
  }
  if (rodzaj === 'miesiac') {
    // Date.UTC przenosi nadmiar miesięcy na lata, a dzień 0 to ostatni dzień poprzedniego miesiąca
    return { rodzaj, od: dobaZ(r, m - wstecz, 1), do: dobaZ(r, m - wstecz + 1, 0) };
  }
  return { rodzaj, od: dobaZ(r - wstecz, 1, 1), do: dobaZ(r - wstecz, 12, 31) };
}

export type LicznikiCelu = { goal_id: string; done_count: number; missed_count: number };

/**
 * Statystyki okresu dla celów w kolejności z ekranu Start. Cel bez liczników z bazy ma 0 / 0.
 * `pierwszyCel` to data najstarszego celu – do komunikatu pustego okresu (ekran 12a).
 */
export function statystykiOkresu<C extends { goal_id: string; created_on: Doba }>(
  cele: readonly C[],
  liczniki: readonly LicznikiCelu[],
) {
  const wg = new Map(liczniki.map((l) => [l.goal_id, l]));
  const wiersze = cele.map((c) => ({
    ...c,
    wykonania: Number(wg.get(c.goal_id)?.done_count ?? 0),
    pominiecia: Number(wg.get(c.goal_id)?.missed_count ?? 0),
  }));
  return {
    wykonania: wiersze.reduce((s, c) => s + c.wykonania, 0),
    pominiecia: wiersze.reduce((s, c) => s + c.pominiecia, 0),
    cele: wiersze,
    pierwszyCel: cele.reduce<Doba | null>(
      (s, c) => (s !== null && s < c.created_on ? s : c.created_on),
      null,
    ),
  };
}
