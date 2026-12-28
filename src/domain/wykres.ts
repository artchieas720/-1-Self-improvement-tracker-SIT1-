// Seria do wykresu celu (SWS F15): wartość wskaźnika na koniec każdej doby.
import { type Doba, dodajDni } from './doba';
import type { Wpis } from './postep';
import { delta, wskaznikCelu } from './wskaznik';

export type PunktWykresu = { day: Doba; wartosc: number; pominiecie: boolean };

/**
 * Doby od max(od, createdOn) do dzis. Liczniki biegną od początku celu, więc `od` tylko obcina serię.
 * Dziś bierze `todayDone` z postępu (zmienia się od razu po zaliczeniu), a nie wpis z bazy.
 */
export function seriaCelu(
  wpisy: readonly Wpis[],
  createdOn: Doba,
  dzis: Doba,
  todayDone: boolean,
  od: Doba,
): PunktWykresu[] {
  const typy = new Map(wpisy.filter((w) => w.day < dzis).map((w) => [w.day, w.type]));
  const seria: PunktWykresu[] = [];
  let w = 0;
  let p = 0;
  for (let d = createdOn; d <= dzis; d = dodajDni(d, 1)) {
    const typ = d === dzis ? (todayDone ? 'done' : undefined) : typy.get(d);
    if (typ === 'done') w++;
    if (typ === 'missed') p++;
    if (d >= od) seria.push({ day: d, wartosc: wskaznikCelu(w, p), pominiecie: typ === 'missed' });
  }
  return seria;
}

/**
 * Zmiana wskaźnika po każdym wpisie (pkt), z odtworzenia wpisów od początku celu.
 * Dziś liczy tylko, gdy `todayDone` (wpis z bazy dla dziś pomijamy, jak w `seriaCelu`).
 */
export function zmianyWpisow(
  wpisy: readonly Wpis[],
  dzis: Doba,
  todayDone: boolean,
): Map<Doba, number> {
  const wszystkie = wpisy.filter((w) => w.day < dzis);
  if (todayDone) wszystkie.push({ day: dzis, type: 'done' });
  wszystkie.sort((a, b) => (a.day < b.day ? -1 : 1));
  const wynik = new Map<Doba, number>();
  let w = 0;
  let p = 0;
  for (const wpis of wszystkie) {
    const przed = wskaznikCelu(w, p);
    if (wpis.type === 'done') w++;
    else p++;
    wynik.set(wpis.day, delta(przed, wskaznikCelu(w, p)));
  }
  return wynik;
}
