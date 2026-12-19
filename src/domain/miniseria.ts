// Mini-wykres celu na liście Cele: wskaźnik na koniec każdej z ostatnich `dni` dób.
import { type Doba, dodajDni } from './doba';
import { wskaznikCelu } from './wskaznik';

/**
 * Idzie wstecz od dzisiejszego stanu (liczniki z podsumowania): wpis `done` danej doby odejmuje
 * wykonanie, `missed` – pominięcie. Wpisy spoza okna nie są potrzebne; dzisiejszy stan to `todayDone`.
 */
export function miniSeria(
  done: number,
  missed: number,
  todayDone: boolean,
  wpisy: readonly { day: Doba; type: 'done' | 'missed' }[],
  dzis: Doba,
  dni: number,
): number[] {
  const typy = new Map(wpisy.filter((w) => w.day < dzis).map((w) => [w.day, w.type]));
  let w = done;
  let p = missed;
  const seria: number[] = [];
  for (let i = 0; i < dni; i++) {
    seria.unshift(wskaznikCelu(Math.max(w, 0), Math.max(p, 0)));
    const typ = i === 0 ? (todayDone ? 'done' : undefined) : typy.get(dodajDni(dzis, -i));
    if (typ === 'done') w--;
    if (typ === 'missed') p--;
  }
  return seria;
}
