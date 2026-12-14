import { type Doba, dodajDni } from './doba';

const KROK_WZROSTU = 5;
const KROK_SPADKU = 3;

/**
 * KalkulatorNasycenia (F14, K-02, K-09): poziom „Kolory” S w %, liczony od początku osi czasu.
 * - doba z ≥1 wykonaniem: +5 p.p. raz na dobę (dzisiejsza też), maks. 100;
 * - zakończona doba bez wykonania, gdy istniał cel z `created_on < doba`: −3 p.p.;
 * - nigdy poniżej round(0,5 × S_max).
 */
export function nasycenie(
  cele: readonly { created_on: Doba }[],
  dniZWykonaniem: readonly Doba[],
  dzis: Doba,
): number {
  const poczatki = [...cele.map((c) => c.created_on), ...dniZWykonaniem];
  if (poczatki.length === 0) return 0;

  const wykonane = new Set(dniZWykonaniem);
  let s = 0;
  let sMax = 0;
  for (let d = poczatki.reduce((a, b) => (a < b ? a : b)); d <= dzis; d = dodajDni(d, 1)) {
    if (wykonane.has(d)) {
      s = Math.min(100, s + KROK_WZROSTU);
      sMax = Math.max(sMax, s);
    } else if (d < dzis && cele.some((c) => c.created_on < d)) {
      s = Math.max(s - KROK_SPADKU, Math.round(0.5 * sMax));
    }
  }
  return s;
}
