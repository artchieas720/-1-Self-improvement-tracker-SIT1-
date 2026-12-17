// Co zdarzenia logowania robią z sesją i dokąd wraca aplikacja bez niej (F02 kryt. 3 i 4, F04)
// – osobno, żeby dało się to przetestować.

/**
 * Sesja po zdarzeniu. INITIAL_SESSION bez sesji znaczy też „nie udało się odświeżyć tokenu”
 * (np. brak sieci), więc nie wylogowuje. Odrzucony token i wylogowanie zgłasza SIGNED_OUT.
 */
export function sesjaPoZdarzeniu<T>(poprzednia: T | null, zdarzenie: string, nowa: T | null) {
  return zdarzenie === 'INITIAL_SESSION' ? (nowa ?? poprzednia) : nowa;
}

/**
 * Czy zamiast ekranu powitalnego pokazać logowanie. Wylogowanie w tej sesji aplikacji prowadzi na
 * logowanie; usunięcie konta – na ekran powitalny. Inne zdarzenia bez sesji zostawiają stan.
 */
export function pokazLogowanie(
  poprzednio: boolean,
  zdarzenie: string,
  maSesje: boolean,
  poUsunieciuKonta: boolean,
): boolean {
  if (zdarzenie === 'SIGNED_OUT') return !poUsunieciuKonta;
  return poprzednio && !maSesje;
}
