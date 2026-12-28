// Kalendarz historii (F17, ekran 13): siatka miesiąca od poniedziałku i stan doby.
// Stan zawsze ma też symbol (✓ / ✕), nigdy tylko kolor – to wymaganie SWS.
import { type Doba, dodajDni } from './doba';

/** Wiersze od poniedziałku do niedzieli; pola poza miesiącem to null. */
export function tygodnieMiesiaca(od: Doba, doDnia: Doba): (Doba | null)[][] {
  const [r, m, d] = od.split('-').map(Number);
  const przesuniecie = (new Date(Date.UTC(r, m - 1, d)).getUTCDay() + 6) % 7;
  const pola: (Doba | null)[] = Array<Doba | null>(przesuniecie).fill(null);
  for (let dzien = od; dzien <= doDnia; dzien = dodajDni(dzien, 1)) pola.push(dzien);
  while (pola.length % 7 !== 0) pola.push(null);
  return Array.from({ length: pola.length / 7 }, (_, i) => pola.slice(i * 7, i * 7 + 7));
}

export type StanDnia = {
  rodzaj: 'wykonany' | 'pominiety' | 'brak';
  wykonane: number;
  wszystkie: number;
};

/** Stan doby: cele istniejące tego dnia (created_on ≤ doba), opcjonalnie tylko `goalId`. */
export function stanDnia(
  dzien: Doba,
  wpisy: readonly { goal_id: string; day: Doba; type: 'done' | 'missed' }[],
  cele: readonly { goal_id: string; created_on: Doba }[],
  dzis: Doba,
  goalId?: string,
): StanDnia {
  const ids = new Set(
    cele
      .filter((c) => c.created_on <= dzien && (!goalId || c.goal_id === goalId))
      .map((c) => c.goal_id),
  );
  const dnia = wpisy.filter((w) => w.day === dzien && ids.has(w.goal_id));
  const wykonane = new Set(dnia.filter((w) => w.type === 'done').map((w) => w.goal_id)).size;
  const pominiete = new Set(dnia.filter((w) => w.type === 'missed').map((w) => w.goal_id)).size;
  const wszystkie = ids.size;
  const rodzaj =
    dzien > dzis || wszystkie === 0
      ? 'brak'
      : wykonane >= 1
        ? 'wykonany'
        : pominiete === wszystkie
          ? 'pominiety'
          : 'brak';
  return { rodzaj, wykonane, wszystkie };
}
