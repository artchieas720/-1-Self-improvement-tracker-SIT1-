// Stan konta i jego przeliczenie po zaliczeniu / cofnięciu (F09, F10, F12–F14). Nazwy pól jak w get_goals_summary.
import type { Doba } from './doba';
import { nasycenie } from './nasycenie';
import { delta, wskaznikCelu, wskaznikOgolny } from './wskaznik';

export type Cel = {
  goal_id: string;
  name: string;
  description: string | null;
  reminder_time: string | null;
  created_on: Doba;
  done_count: number;
  missed_count: number;
  today_done: boolean;
};

export type Postep = { cele: Cel[]; dniZWykonaniem: Doba[] };

/** Wpis celu z tabeli entries (ICK 09 „Ostatnie wpisy”). */
export type Wpis = { day: Doba; type: 'done' | 'missed' };

/**
 * Postęp bez usuniętego celu (F08 kryt. 2): wskaźnik ogólny liczy się z pozostałych celów.
 * Z dni z wykonaniem od razu znika dzisiejsza doba (gdy żaden z pozostałych celów nie jest dziś
 * zaliczony) i doby sprzed najstarszego pozostałego celu. Starsze doby, w których wykonany był
 * tylko usunięty cel, zna dopiero serwer, więc poprawia je odczyt po usunięciu.
 */
export function bezCelu(postep: Postep, goalId: string, dzis: Doba): Postep {
  const cele = postep.cele.filter((c) => c.goal_id !== goalId);
  const start = cele.reduce<Doba | null>(
    (s, c) => (s !== null && s < c.created_on ? s : c.created_on),
    null,
  );
  const dzisZaliczone = cele.some((c) => c.today_done);
  return {
    cele,
    dniZWykonaniem: postep.dniZWykonaniem.filter(
      (d) => start !== null && d >= start && (d !== dzis || dzisZaliczone),
    ),
  };
}

/**
 * Ostatnie wpisy celu do szczegółów (ICK 09). Dzisiejszy stan bierzemy z postępu, bo zmienia się
 * od razu po zaliczeniu; starsze wpisy przychodzą z bazy. Dziś może być tylko wykonanie (F11).
 */
export function ostatnieWpisy(todayDone: boolean, starsze: readonly Wpis[], dzis: Doba): Wpis[] {
  const przed = starsze.filter((w) => w.day < dzis);
  return todayDone ? [{ day: dzis, type: 'done' }, ...przed] : przed;
}

/** Postęp po zaliczeniu (done) albo cofnięciu dzisiejszego wpisu. Powtórzenie niczego nie zmienia. */
export function ustawZaliczenie(postep: Postep, goalId: string, dzis: Doba, done: boolean): Postep {
  const cele = postep.cele.map((c) =>
    c.goal_id === goalId && c.today_done !== done
      ? { ...c, today_done: done, done_count: c.done_count + (done ? 1 : -1) }
      : c,
  );
  const wczesniej = postep.dniZWykonaniem.filter((d) => d !== dzis);
  return {
    cele,
    dniZWykonaniem: cele.some((c) => c.today_done) ? [...wczesniej, dzis] : wczesniej,
  };
}

export function policz({ cele, dniZWykonaniem }: Postep, dzis: Doba) {
  const W = cele.reduce((s, c) => s + c.done_count, 0);
  const P = cele.reduce((s, c) => s + c.missed_count, 0);
  const zaliczone = cele.filter((c) => c.today_done).length;
  const ogolny = wskaznikOgolny(W, P);
  return {
    ogolny,
    zmianaDzis: delta(wskaznikOgolny(W - zaliczone, P), ogolny),
    kolory: nasycenie(cele, dniZWykonaniem, dzis),
    zaliczone,
    cele: cele.map((c) => {
      const wskaznik = wskaznikCelu(c.done_count, c.missed_count);
      const przed = wskaznikCelu(c.done_count - (c.today_done ? 1 : 0), c.missed_count);
      return { ...c, wskaznik, zmianaDzis: delta(przed, wskaznik) };
    }),
  };
}
