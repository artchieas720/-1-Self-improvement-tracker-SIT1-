// NF03 kryt. 1: kontrast WCAG 2.1 tekstu dla Kolorów 0%, 5%, …, 100%.
import { theme } from '@/ui/ThemeContext';
import { mieszaj, plamyDlaKolorow, TLO } from '@/ui/tlo';

function luminancja(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function kontrast(a: string, b: string) {
  const [x, y] = [luminancja(a), luminancja(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const { color } = theme;

/** Biel 88% szkła na Androidzie i starszym iOS (SWS F14). */
const naSzkle = (tlo: string) => mieszaj(tlo, '#FFFFFF', 0.88);

it('plamy tła: 0% szare, 44% jak w Figmie, dalej coraz mocniejsze', () => {
  expect(plamyDlaKolorow(0)).toEqual(['#D6D6D6', '#D6D6D6', '#D6D6D6']);
  expect(plamyDlaKolorow(44)).toEqual(['#BEAAE0', '#A1D3DF', '#B6DFCC']);
  expect(plamyDlaKolorow(100)).toEqual(['#AC90DA', '#85C9D8', '#A2DABF']);
});

it.each(Array.from({ length: 21 }, (_, i) => i * 5))('tekst na tle przy Kolorach %i%%', (s) => {
  const barwy = [TLO, ...plamyDlaKolorow(s)];
  for (const a of barwy)
    for (const b of barwy)
      for (const t of [0, 0.25, 0.5]) {
        const tlo = mieszaj(a, b, t);
        expect(kontrast(color.text, tlo)).toBeGreaterThanOrEqual(4.5);
        expect(kontrast(color.textOnBg, tlo)).toBeGreaterThanOrEqual(4.5);
        expect(kontrast(color.text, naSzkle(tlo))).toBeGreaterThanOrEqual(11.5);
        expect(kontrast(color.textOnBg, naSzkle(tlo))).toBeGreaterThanOrEqual(5.8);
      }
});

it('tekst na kartach, chipach i przyciskach', () => {
  for (const c of [color.text, color.textSecondary, color.error, color.success, color.link])
    expect(kontrast(c, color.surface)).toBeGreaterThanOrEqual(4.5);
  expect(kontrast(color.success, color.successChipBg)).toBeGreaterThanOrEqual(4.5);
  expect(kontrast(color.errorChipText, color.errorChipBg)).toBeGreaterThanOrEqual(4.5);
  expect(kontrast(color.onPrimary, color.primary)).toBeGreaterThanOrEqual(4.5);
  expect(kontrast(color.inicjaly, color.inicjalyBg)).toBeGreaterThanOrEqual(4.5);
});

it('obrys fokusu widać na karcie i na tle S0 (≥ 3:1)', () => {
  for (const tlo of [color.surface, TLO])
    expect(kontrast(color.fokus, tlo)).toBeGreaterThanOrEqual(3);
});

it('błędy i linki na ekranach logowania (tło S0)', () => {
  for (const c of [color.textSecondary, color.error, color.link])
    expect(kontrast(c, TLO)).toBeGreaterThanOrEqual(4.5);
});
