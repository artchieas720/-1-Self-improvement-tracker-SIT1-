// Tło strony zależne od Kolorów (F14, ICK karta 7): S0 jednolita szarość, S100 gradient fiolet → turkus.
const S0 = '#EEEEF1';
const S100 = ['#C9B8F0', '#B5E3EA'] as const;

const kanaly = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Barwa pośrednia między a i b; t od 0 do 1. */
export function mieszaj(a: string, b: string, t: number): string {
  const kb = kanaly(b);
  const hex = kanaly(a).map((x, i) => Math.round(x + (kb[i] - x) * t).toString(16));
  return `#${hex.map((h) => h.padStart(2, '0')).join('')}`.toUpperCase();
}

/** Dwa końce gradientu tła dla poziomu Kolorów 0–100. */
export function tloDlaKolorow(kolory: number): [string, string] {
  return [mieszaj(S0, S100[0], kolory / 100), mieszaj(S0, S100[1], kolory / 100)];
}
