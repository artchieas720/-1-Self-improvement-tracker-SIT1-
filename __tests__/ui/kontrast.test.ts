// NF03 kryt. 1: kontrast WCAG 2.1 tekstu dla Kolorów 0%, 5%, …, 100%.
import { theme } from '@/ui/ThemeContext';
import { mieszaj, tloDlaKolorow } from '@/ui/tlo';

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

it('końce skali tła: S0 szare, S100 fiolet i turkus', () => {
  expect(tloDlaKolorow(0)).toEqual(['#EEEEF1', '#EEEEF1']);
  expect(tloDlaKolorow(100)).toEqual(['#C9B8F0', '#B5E3EA']);
});

it.each(Array.from({ length: 21 }, (_, i) => i * 5))('tekst na tle przy Kolorach %i%%', (s) => {
  const [od, doKoloru] = tloDlaKolorow(s);
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const tlo = mieszaj(od, doKoloru, t);
    expect(kontrast(color.text, tlo)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(color.textSecondary, tlo)).toBeGreaterThanOrEqual(4.5);
  }
});

it('tekst na kartach, chipach i przyciskach', () => {
  for (const c of [color.text, color.textSecondary, color.error, color.success, color.link])
    expect(kontrast(c, color.surface)).toBeGreaterThanOrEqual(4.5);
  expect(kontrast(color.success, color.successChipBg)).toBeGreaterThanOrEqual(4.5);
  expect(kontrast(color.errorChipText, color.errorChipBg)).toBeGreaterThanOrEqual(4.5);
  expect(kontrast(color.onPrimary, color.primary)).toBeGreaterThanOrEqual(4.5);
});

it('błędy i linki na ekranach logowania (tło S0)', () => {
  const [tlo] = tloDlaKolorow(0);
  expect(kontrast(color.error, tlo)).toBeGreaterThanOrEqual(4.5);
  expect(kontrast(color.link, tlo)).toBeGreaterThanOrEqual(4.5);
});
