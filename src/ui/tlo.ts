// Tło strony zależne od Kolorów (F14): trzy rozmyte plamy z Figmy na jasnej szarości.
export const TLO = '#EEEEF1';

// Barwy plam (fiolet, turkus, zieleń) w punktach skali. 0% i 44% odczytane z Figmy (06, 07);
// 100% to najmocniejsze barwy, przy których textOnBg ma jeszcze 4,5:1.
const SKALA = [
  [0, ['#D6D6D6', '#D6D6D6', '#D6D6D6']],
  [44, ['#BEAAE0', '#A1D3DF', '#B6DFCC']],
  [100, ['#AC90DA', '#85C9D8', '#A2DABF']],
] as const;

const kanaly = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Barwa pośrednia między a i b; t od 0 do 1. */
export function mieszaj(a: string, b: string, t: number): string {
  const kb = kanaly(b);
  const hex = kanaly(a).map((x, i) => Math.round(x + (kb[i] - x) * t).toString(16));
  return `#${hex.map((h) => h.padStart(2, '0')).join('')}`.toUpperCase();
}

/** Barwy plam dla poziomu Kolorów 0–100: fiolet, turkus, zieleń. */
export function plamyDlaKolorow(kolory: number): string[] {
  const [[od, a], [do_, b]] = kolory <= SKALA[1][0] ? [SKALA[0], SKALA[1]] : [SKALA[1], SKALA[2]];
  return a.map((barwa, i) => mieszaj(barwa, b[i], (kolory - od) / (do_ - od)));
}

// Elipsa z Figmy z rozmyciem 40 px: promienie i środek, x w % szerokości ekranu 390.
const plama = (barwa: string, rozmiar: string, srodek: string) =>
  `radial-gradient(ellipse ${rozmiar} at ${srodek}, ${barwa} 40%, ${barwa}80 70%, ${barwa}00 100%)`;

/** Plamy jako `backgroundImage`; pierwsza leży na wierzchu. */
export function gradientPlam(kolory: number): string {
  const [fiolet, turkus, zielen] = plamyDlaKolorow(kolory);
  return [
    plama(zielen, '245px 205px', '53% 295px'),
    plama(turkus, '240px 230px', '92% 80px'),
    plama(fiolet, '280px 250px', '28% 50px'),
  ].join(', ');
}
