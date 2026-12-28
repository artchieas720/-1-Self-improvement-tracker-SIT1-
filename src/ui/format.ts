import type { Doba } from '@/domain/doba';
import type { Okres } from '@/domain/okres';
import { round1 } from '@/domain/wskaznik';
import { S } from '@/ui/strings.pl';

/** „111,5” – jedno miejsce po przecinku (F12 kryt. 3). */
export const liczba = (x: number) => round1(x).toFixed(1).replace('.', ',');

export const pkt = (x: number) => `${liczba(x)} pkt`;

/** „+2,2 pkt” / „−1,0 pkt”. */
export const zmianaPkt = (x: number) => `${x < 0 ? '−' : '+'}${pkt(Math.abs(x))}`;

/** Skrót celu w kółku: dwie pierwsze litery nazwy, „Trening siłowy” → „TR”. */
export const skrot = (nazwa: string) => [...nazwa].slice(0, 2).join('').toLocaleUpperCase('pl');

export const godzina = (d: Date) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** „14.10.2026” z doby „2026-10-14”. */
export const data = (doba: Doba) => doba.split('-').reverse().join('.');

/** Godzina przypomnienia z kolumny `time` („07:30:00” → „07:30”). */
export const przypomnienie = (reminder: string | null) => reminder?.slice(0, 5) ?? null;

const czesci = (doba: Doba) => doba.split('-').map(Number) as [number, number, number];

/** „14 października 2026”. */
export function dataSlownie(doba: Doba) {
  const [r, m, d] = czesci(doba);
  return `${d} ${S.MONTHS_OF[m - 1]} ${r}`;
}

type Formy = readonly [string, string, string];

/** Forma po liczebniku: 1 wykonanie, 2–4 wykonania, 5 wykonań; 0 i 12–14 jak 5, 22–24 jak 2. */
export function odmiana(n: number, [jeden, kilka, wiele]: Formy) {
  const j = n % 10;
  const d = n % 100;
  return n === 1 ? jeden : j >= 2 && j <= 4 && (d < 12 || d > 14) ? kilka : wiele;
}

/** „20 wykonań”. */
export const ile = (n: number, formy: Formy) => `${n} ${odmiana(n, formy)}`;

/** Nagłówek okresu: „19–25 października 2026”, „Październik 2026”, „2026”. */
export function etykietaOkresu({ rodzaj, od, do: koniec }: Okres) {
  const [r1, m1, d1] = czesci(od);
  const [r2, m2, d2] = czesci(koniec);
  if (rodzaj === 'rok') return String(r1);
  if (rodzaj === 'miesiac') return `${S.MONTHS[m1 - 1]} ${r1}`;
  if (r1 !== r2) return `${dataSlownie(od)} – ${dataSlownie(koniec)}`;
  if (m1 !== m2) return `${d1} ${S.MONTHS_OF[m1 - 1]} – ${d2} ${S.MONTHS_OF[m2 - 1]} ${r2}`;
  return `${d1}–${d2} ${S.MONTHS_OF[m2 - 1]} ${r2}`;
}
