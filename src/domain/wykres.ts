// Seria do wykresu celu (SWS F15): wartość wskaźnika na koniec każdej doby.
import { type Doba, dodajDni } from './doba';
import type { Wpis } from './postep';
import { wskaznikCelu } from './wskaznik';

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
