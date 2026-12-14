// KalkulatorWskaznika (SWS F12, F13, NF06). Pełna precyzja; zaokrąglenie tylko przy prezentacji.

/** Wskaźnik celu: 100 × 1,01^w × 0,99^p (w – wpisy done, p – wpisy missed tego celu). */
export function wskaznikCelu(w: number, p: number): number {
  return 100 * 1.01 ** w * 0.99 ** p;
}

/** Wskaźnik ogólny (K-01, „jeden wór”): ten sam wzór na sumach W i P wszystkich celów. */
export function wskaznikOgolny(W: number, P: number): number {
  return wskaznikCelu(W, P);
}

/** Wartość wyświetlana: jedno miejsce po przecinku. */
export function round1(x: number): number {
  return Math.round(x * 10) / 10;
}

/** Zmiana = różnica wartości wyświetlanych, round1(po) − round1(przed), bez błędu float (2,2 a nie 2,2000000000000028). */
export function delta(przed: number, po: number): number {
  return (Math.round(po * 10) - Math.round(przed * 10)) / 10;
}
