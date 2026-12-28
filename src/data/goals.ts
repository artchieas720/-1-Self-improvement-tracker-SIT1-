// Kontrakty I02: odczyt agregujący, pominięcia, zapis i cofnięcie wykonania, zapis celu.
import { zmierz } from '@/data/pomiar';
import { supabase } from '@/data/supabase';
import type { PolaCelu } from '@/domain/cel';
import { brakujaceDoby, type Doba } from '@/domain/doba';
import type { LicznikiCelu } from '@/domain/okres';
import type { Cel, Postep, Wpis } from '@/domain/postep';

const DUPLIKAT = '23505';

async function podsumowanie(dzis: Doba) {
  const { data, error } = await supabase.rpc('get_goals_summary', { p_today: dzis });
  if (error) throw error;
  return data as (Cel & { known_days: Doba[] | null })[];
}

async function dniZWykonaniem() {
  const { data, error } = await supabase.rpc('get_daily_done_days');
  if (error) throw error;
  return data as Doba[];
}

/** Odczyt postępu; przy okazji dopisuje pominięcia za zakończone doby (I02-F11, idempotentnie). */
export function pobierzPostep(userId: string, dzis: Doba): Promise<Postep> {
  return zmierz('postęp', () => odczytajPostep(userId, dzis));
}

async function odczytajPostep(userId: string, dzis: Doba): Promise<Postep> {
  // Pominięcia nie zmieniają dni z wykonaniem, więc oba odczyty idą naraz (NF07: jedno czekanie mniej).
  const [pierwsze, dni] = await Promise.all([podsumowanie(dzis), dniZWykonaniem()]);
  let cele = pierwsze;
  const pominiecia = cele.flatMap((c) =>
    c.known_days
      ? brakujaceDoby(
          c,
          c.known_days.map((day) => ({ day })),
          dzis,
        ).map((day) => ({ goal_id: c.goal_id, user_id: userId, day, type: 'missed' }))
      : [],
  );
  if (pominiecia.length > 0) {
    const { error } = await supabase
      .from('entries')
      .upsert(pominiecia, { onConflict: 'goal_id,day', ignoreDuplicates: true });
    if (error) throw error;
    cele = await podsumowanie(dzis);
  }
  return { cele, dniZWykonaniem: dni };
}

/**
 * I02-F09. Sukces to odesłany przez bazę wiersz, a nie sam kod 201: bez tego uszkodzona odpowiedź
 * dawała fałszywe „Zaliczono”. Duplikat znaczy, że wcześniejsza próba dotarła do bazy, więc to sukces.
 */
export async function zapiszWykonanie(userId: string, goalId: string, day: Doba) {
  const { data, error } = await supabase
    .from('entries')
    .insert({ goal_id: goalId, user_id: userId, day, type: 'done' })
    .select('id, goal_id, day, type, created_at')
    .single();
  if (error?.code === DUPLIKAT) return;
  if (error) throw error;
  const zapisany =
    data?.id &&
    data.created_at &&
    data.goal_id === goalId &&
    data.day === day &&
    data.type === 'done';
  if (!zapisany) throw new Error('Odpowiedź serwera bez zapisanego wpisu');
}

/** I02-F10. */
export async function cofnijWykonanie(goalId: string, day: Doba) {
  const { error } = await supabase
    .from('entries')
    .delete()
    .eq('goal_id', goalId)
    .eq('day', day)
    .eq('type', 'done');
  if (error) throw error;
}

const kolumny = ({ name, description, reminder }: PolaCelu) => ({
  name: name.trim(),
  description: description.trim() || null,
  reminder_time: reminder.trim() || null,
});

/** F05. Id nadaje formularz, więc ponowienie po utraconej odpowiedzi nie tworzy drugiego celu. */
export async function dodajCel(userId: string, id: string, pola: PolaCelu, dzis: Doba) {
  const { error } = await supabase
    .from('goals')
    .upsert({ id, user_id: userId, created_on: dzis, ...kolumny(pola) });
  if (error) throw error;
}

/** F07. `single()` zgłasza błąd, gdy celu już nie ma (np. usunięty na drugim urządzeniu). */
export async function zmienCel(id: string, pola: PolaCelu) {
  const { error } = await supabase
    .from('goals')
    .update(kolumny(pola))
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}

/**
 * F08. Wpisy celu usuwa kaskada w bazie. Celu, którego już nie ma, nie traktujemy jako błędu:
 * ponowienie po zgubionej odpowiedzi kończy się sukcesem.
 */
export async function usunCel(id: string) {
  const { error } = await supabase.from('goals').delete().eq('id', id);
  if (error) throw error;
}

/** F16, NF07. Liczniki każdego celu w okresie [od, do] liczy baza, bez pobierania wpisów. */
export function pobierzLicznikiOkresu(od: Doba, doDnia: Doba) {
  return zmierz('statystyki', async () => {
    const { data, error } = await supabase.rpc('get_period_summary', { p_from: od, p_to: doDnia });
    if (error) throw error;
    return data as LicznikiCelu[];
  });
}

/** Ostatnie zakończone doby celu (ICK 09). Dzisiejszy stan zna już `pobierzPostep`. */
export async function pobierzStarszeWpisy(goalId: string, dzis: Doba, ile: number) {
  const { data, error } = await supabase
    .from('entries')
    .select('day, type')
    .eq('goal_id', goalId)
    .lt('day', dzis)
    .order('day', { ascending: false })
    .limit(ile);
  if (error) throw error;
  return data as Wpis[];
}

export type WpisCelu = Wpis & { goal_id: string };

/**
 * Wpisy wszystkich celów w dobach [od, do] – kalendarz Historii (F17) i słupki dni w Statystykach.
 * shortcut: PostgREST oddaje najwyżej 1000 wierszy, czyli ok. 30 celów na miesiąc; przy większych
 * kontach liczenie trzeba przenieść do funkcji SQL jak get_period_summary.
 */
export async function pobierzWpisyOkresu(od: Doba, doDnia: Doba) {
  const { data, error } = await supabase
    .from('entries')
    .select('goal_id, day, type')
    .gte('day', od)
    .lte('day', doDnia)
    .order('day');
  if (error) throw error;
  return data as WpisCelu[];
}

/** Wszystkie wpisy jednego celu od najstarszego – wykres wskaźnika celu (F15). */
export async function pobierzWpisyCelu(goalId: string) {
  const { data, error } = await supabase
    .from('entries')
    .select('day, type')
    .eq('goal_id', goalId)
    .order('day');
  if (error) throw error;
  return data as Wpis[];
}
