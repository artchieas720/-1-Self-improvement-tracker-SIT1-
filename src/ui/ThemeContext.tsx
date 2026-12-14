import { createContext, type ReactNode, useContext } from 'react';

// System wizualny v2 (ICK zajęcia 5, karta 7, 13.12.2026). Kontrasty zmierzone w karcie.
// shortcut: tło stałe dla S0; tryby S0/S50/S100 i gradient zależny od Kolorów dochodzą w Sprincie B (PB14).
export const theme = {
  color: {
    text: '#0B0B0F', // tekst/główny, 19,6:1 na #FFFFFF
    textSecondary: '#4A4A52', // tekst/pomocniczy, 8,8:1 na #FFFFFF
    primary: '#0B0B0F', // akcja/główna – czarna pigułka
    onPrimary: '#FFFFFF',
    primaryDisabled: '#D1D1D6',
    onPrimaryDisabled: '#8E8E93',
    surface: '#FFFFFF', // karty, arkusze, pola, pasek zakładek
    background: '#EEEEF1', // tło strony w trybie S0
    error: '#C0263A',
    errorChipText: '#B42335',
    errorChipBg: '#FDECEE',
    success: '#1E7A46',
    successChipBg: '#E3F4EA',
    link: '#2340C8', // link i obrys fokusu
    border: '#D1D1D6',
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

export type Theme = typeof theme;

const ThemeContext = createContext<Theme>(theme);

export function ThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
