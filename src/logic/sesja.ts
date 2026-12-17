// Dokąd wraca aplikacja bez sesji (F02 kryt. 4, F04) – osobno, żeby dało się to przetestować.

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
