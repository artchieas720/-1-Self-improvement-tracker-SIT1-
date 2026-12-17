// Ponawianie planowania przypomnień (F20, NF10): próba, a po błędzie kolejne po 1, 2 i 4 s.

export const OPOZNIENIA_MS: readonly number[] = [1000, 2000, 4000];

export type Czekaj = (ms: number) => Promise<void>;

const spij: Czekaj = (ms) => new Promise((koniec) => setTimeout(koniec, ms));

/** Wynik pierwszej udanej próby albo błąd ostatniej, gdy zawiodły wszystkie. */
export async function zPonowieniem<T>(
  proba: () => Promise<T>,
  opoznienia: readonly number[] = OPOZNIENIA_MS,
  czekaj: Czekaj = spij,
): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await proba();
    } catch (e) {
      if (i >= opoznienia.length) throw e;
      await czekaj(opoznienia[i]);
    }
  }
}
