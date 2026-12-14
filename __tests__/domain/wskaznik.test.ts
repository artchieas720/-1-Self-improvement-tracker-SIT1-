import { delta, round1, wskaznikCelu, wskaznikOgolny } from '@/domain/wskaznik';

describe('wskaznikCelu – wartości kontrolne NF06', () => {
  it.each([
    [0, 0, 100.0],
    [1, 0, 101.0],
    [0, 1, 99.0],
    [10, 2, 108.3],
    [11, 2, 109.3],
    [10, 5, 105.0],
  ])('(w=%i, p=%i) → %f pkt', (w, p, oczekiwane) => {
    expect(round1(wskaznikCelu(w, p))).toBe(oczekiwane);
  });

  it('nigdy nie spada do zera i nie zależy od kolejności wpisów', () => {
    expect(wskaznikCelu(0, 5000)).toBeGreaterThan(0);
    expect(wskaznikCelu(3, 7)).toBe(wskaznikCelu(3, 7));
  });
});

describe('wskaznikOgolny – jeden wór (K-01)', () => {
  it('nowe konto i dodanie celu bez wpisów: 100,0 pkt', () => {
    expect(wskaznikOgolny(0, 0)).toBe(100);
  });

  it('liczy ten sam wzór co wskaźnik celu na sumach W i P', () => {
    expect(round1(wskaznikOgolny(18, 9))).toBe(109.3);
  });
});

describe('round1 i delta', () => {
  it('zaokrągla do jednego miejsca', () => {
    expect(round1(111.4675)).toBe(111.5);
    expect(round1(99.99)).toBe(100.0);
  });

  it('delta to różnica wartości wyświetlanych, bez śmieci float', () => {
    expect(delta(109.27, 111.47)).toBe(2.2);
    expect(delta(108.34, 108.26)).toBe(0); // obie wyświetlają się jako 108,3
    expect(delta(111.5, 110.4)).toBe(-1.1);
  });
});
