import { dodajDni } from '@/domain/doba';
import { nasycenie } from '@/domain/nasycenie';

const cel = (created_on: string) => ({ created_on });
const kolejne = (od: string, ile: number) => Array.from({ length: ile }, (_, i) => dodajDni(od, i));

describe('nasycenie – Kolory S (F14, K-02, K-09)', () => {
  it('nowe konto bez celów i wpisów: 0%', () => {
    expect(nasycenie([], [], '2026-10-14')).toBe(0);
  });

  it('+5 p.p. raz na dobę, także za dzisiejsze wykonanie', () => {
    expect(nasycenie([cel('2026-10-14')], ['2026-10-14'], '2026-10-14')).toBe(5);
    expect(nasycenie([cel('2026-10-14')], ['2026-10-14', '2026-10-15'], '2026-10-15')).toBe(10);
  });

  it('dzisiejsza doba bez wykonania jeszcze nie obniża S', () => {
    expect(nasycenie([cel('2026-10-14')], ['2026-10-14'], '2026-10-15')).toBe(5);
  });

  it('nie przekracza 100%', () => {
    expect(nasycenie([cel('2026-01-01')], kolejne('2026-01-01', 30), '2026-01-30')).toBe(100);
  });

  it('dzień utworzenia pierwszego celu i doby bez celów nie obniżają S (K-09)', () => {
    // wykonanie 01.10, cel A usunięty (nie ma go w danych), cel B utworzony 10.10
    expect(nasycenie([cel('2026-10-10')], ['2026-10-01'], '2026-10-11')).toBe(5);
    // 10.10 to dzień utworzenia, 11.10 zakończona doba z celem z wcześniejszej doby → −3, podłoga 3
    expect(nasycenie([cel('2026-10-10')], ['2026-10-01'], '2026-10-12')).toBe(3);
  });

  it('po długiej przerwie zatrzymuje się na round(0,5 × S_max)', () => {
    const wykonane = kolejne('2026-01-01', 20); // 100%
    expect(nasycenie([cel('2026-01-01')], wykonane, '2026-12-31')).toBe(50);
  });
});
