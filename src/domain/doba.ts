// Doba lokalna (SWS „Doba”, WO07) jako tekst RRRR-MM-DD – taki sam jak kolumna `date` w Postgresie.
// Arytmetyka na UTC, więc zmiana czasu (np. 25.10.2026) nie gubi ani nie dubluje dób (R10, R13).

export type Doba = string;

/** Doba według strefy czasowej telefonu. */
export function dobaLokalna(chwila: Date = new Date()): Doba {
  const mm = String(chwila.getMonth() + 1).padStart(2, '0');
  const dd = String(chwila.getDate()).padStart(2, '0');
  return `${chwila.getFullYear()}-${mm}-${dd}`;
}

export function dodajDni(doba: Doba, dni: number): Doba {
  const [r, m, d] = doba.split('-').map(Number);
  return new Date(Date.UTC(r, m - 1, d + dni)).toISOString().slice(0, 10);
}

/**
 * RegulyWykonan.brakujaceDoby (F11, K-07): zakończone doby bez żadnego wpisu,
 * od dnia po utworzeniu celu do wczoraj (`created_on < day < dzis`). Dzień utworzenia nie jest pominięciem.
 */
export function brakujaceDoby(
  cel: { created_on: Doba },
  wpisy: readonly { day: Doba }[],
  dzis: Doba,
): Doba[] {
  const zajete = new Set(wpisy.map((w) => w.day));
  const wynik: Doba[] = [];
  for (let d = dodajDni(cel.created_on, 1); d < dzis; d = dodajDni(d, 1)) {
    if (!zajete.has(d)) wynik.push(d);
  }
  return wynik;
}

/** Cofnąć można tylko wpis z bieżącej doby lokalnej (F10 kryt. 2–3). */
export function mozeCofnac(dzienWpisu: Doba, dzis: Doba): boolean {
  return dzienWpisu === dzis;
}
