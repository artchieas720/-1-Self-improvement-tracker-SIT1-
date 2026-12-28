import { createContext, type ReactNode, useContext, useMemo } from 'react';

import { gradientPlam, TLO } from './tlo';

// System wizualny v2 (ICK zajęcia 5 i 7): te same wartości co zmienne „Kolory” w Figmie. Kontrasty w kartach.
// textSecondary, error, success i link tylko na surface albo na tle S0 (ekrany auth): na plamach koloru
// mają poniżej 4,5:1. Tekst pomocniczy wprost na tle albo na szkle to textOnBg.
export const theme = {
  color: {
    text: '#0B0B0F', // tekst/główny, 19,6:1 na #FFFFFF
    textSecondary: '#5E5E68', // tekst/pomocniczy, 6,4:1 na #FFFFFF
    textOnBg: '#2E2E35', // tekst/treść z Figmy: podpisy na tle i na szkle
    primary: '#0B0B0F', // akcja/główna – czarna pigułka
    onPrimary: '#FFFFFF',
    primaryDisabled: '#D1D1D6',
    onPrimaryDisabled: '#8E8E93',
    surface: '#FFFFFF', // karty, arkusze, pola, pasek zakładek
    error: '#B3263C', // status/błąd, 6,4:1 na #FFFFFF
    errorChipText: '#B42335',
    errorChipBg: '#FDECEE',
    success: '#06603F', // status/sukces, 7,6:1 na #FFFFFF
    successChipBg: '#D6F2E4',
    link: '#2340C8', // akcent/link
    fokus: '#2B4DE0', // akcent/fokus – obrys aktywnego pola
    border: '#D1D1D6',
    kolory: '#8459CF', // pasek „Kolory X%”
    inicjalyBg: '#E6DFF2', // kółko ze skrótem celu, jedno dla wszystkich celów (WO05)
    inicjaly: '#402C63',
    odznaka: '#0A7D52',
    wykres: '#3B5BFF', // słupki dni w Statystykach (Figma), bez tekstu
    wykresBg: '#E4E9FF', // chip „x z y”, tekst color.link (≥ 4,5:1)
  },
  // Pięć rozmiarów, sześć stylów (display, H1, H2, body, label, caption).
  text: {
    display: { fontSize: 56, fontWeight: '700', lineHeight: 60 },
    h1: { fontSize: 32, fontWeight: '700', lineHeight: 38 },
    h2: { fontSize: 20, fontWeight: '600', lineHeight: 26 },
    body: { fontSize: 17, fontWeight: '400', lineHeight: 24 },
    label: { fontSize: 17, fontWeight: '600', lineHeight: 22 },
    caption: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  },
  space: { xs: 4, s: 8, m: 16, l: 24, xl: 32, xxl: 48 },
  size: {
    screenMargin: 16,
    button: 56, // przycisk główny i szybkie akcje
    goalRow: 56,
    tabBar: 64,
    minTouch: 48, // cel dotyku (NF03)
    radiusPill: 28, // połowa wysokości przycisku 56
  },
} as const;

/** Style tła strony dla danego poziomu Kolorów – do sceneStyle / contentStyle nawigatora. */
function zTlem(kolory: number) {
  return {
    ...theme,
    tlo: { backgroundColor: TLO, backgroundImage: gradientPlam(kolory) },
  };
}

export type Theme = ReturnType<typeof zTlem>;

const ThemeContext = createContext<Theme>(zTlem(0));

export function ThemeProvider({ kolory, children }: { kolory: number; children: ReactNode }) {
  const value = useMemo(() => zTlem(kolory), [kolory]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
