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
