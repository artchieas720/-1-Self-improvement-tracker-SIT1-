// Uzgadnianie przypomnień z celami (F18–F20, I03). Biblioteka powiadomień i AsyncStorage są za
// interfejsami z src/domain/przypomnienia.ts, więc ta logika działa też na atrapach w testach.
import { type Czekaj, zPonowieniem } from '@/domain/ponawianie';
import {
  type CelDoPrzypomnienia,
  type IMagazynPrzypomnien,
  type INotificationService,
  planUzgodnienia,
} from '@/domain/przypomnienia';

/**
 * Doprowadza powiadomienia do zgodności z listą celów. Każde planowanie ma 3 ponowienia
 * (1, 2, 4 s). Cel, którego nie udało się zaplanować, nie trafia do mapy, więc następne
 * uzgodnienie (np. przy kolejnym starcie) spróbuje znowu. Zwraca takie cele.
 */
export async function uzgodnij(
  cele: readonly CelDoPrzypomnienia[],
  usluga: INotificationService,
  magazyn: IMagazynPrzypomnien,
  czekaj?: Czekaj,
): Promise<{ nieudane: string[] }> {
  const zGodzina = cele.filter((c) => c.reminder_time).map((c) => c.goal_id);
  let plan;
  try {
    const [mapa, wSystemie] = await Promise.all([
      magazyn.odczytaj(),
      zPonowieniem(() => usluga.zaplanowane(), undefined, czekaj),
    ]);
    plan = planUzgodnienia(cele, mapa, wSystemie);
  } catch {
    return { nieudane: zGodzina };
  }

  // Nieudane anulowanie zostaje w systemie i plan wyłapie je przy następnym uzgodnieniu.
  for (const id of plan.anuluj) await usluga.anuluj(id).catch(() => undefined);

  const mapa = { ...plan.zostaja };
  const nieudane: string[] = [];
  for (const { goalId, ...p } of plan.zaplanuj) {
    try {
      await zPonowieniem(() => usluga.zaplanuj({ goalId, ...p }), undefined, czekaj);
      mapa[goalId] = p;
    } catch {
      nieudane.push(goalId);
    }
  }
  await magazyn.zapisz(mapa).catch(() => undefined); // bez zapisu następne uzgodnienie zaplanuje od nowa
  return { nieudane };
}

/** Po wylogowaniu i usunięciu konta (C3, C4): żadnych przypomnień i pusta mapa. */
export async function wyczysc(
  usluga: INotificationService,
  magazyn: IMagazynPrzypomnien,
  czekaj?: Czekaj,
) {
  await zPonowieniem(() => usluga.anulujWszystkie(), undefined, czekaj);
  await magazyn.zapisz({});
}

/**
 * Kolejka zadań: każde startuje po zakończeniu poprzedniego, także nieudanego.
 * Dwa uzgodnienia naraz mogłyby oba uznać przypomnienie za brakujące i zaplanować je dwa razy.
 */
export function kolejka() {
  let ogon: Promise<unknown> = Promise.resolve();
  return <T>(zadanie: () => Promise<T>): Promise<T> => {
    const wynik = ogon.then(() => zadanie());
    ogon = wynik.catch(() => undefined);
    return wynik;
  };
}
