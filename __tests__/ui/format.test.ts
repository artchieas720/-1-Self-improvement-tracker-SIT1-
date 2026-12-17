// Formatowanie dat, okresów i liczebników na ekranach Statystyk i szczegółów celu.
import { okres } from '@/domain/okres';
import { data, dataSlownie, etykietaOkresu, ile, przypomnienie, skrot } from '@/ui/format';
import { S } from '@/ui/strings.pl';

describe('liczebniki', () => {
  it.each([
    [0, '0 wykonań'],
    [1, '1 wykonanie'],
    [2, '2 wykonania'],
    [4, '4 wykonania'],
    [5, '5 wykonań'],
    [12, '12 wykonań'],
    [14, '14 wykonań'],
    [20, '20 wykonań'],
    [22, '22 wykonania'],
    [112, '112 wykonań'],
    [124, '124 wykonania'],
  ])('%i', (n, tekst) => {
    expect(ile(n, S.FORMS_DONE)).toBe(tekst);
  });

  it('pominięcia', () => {
    expect([1, 3, 9].map((n) => ile(n, S.FORMS_MISSED))).toEqual([
      '1 pominięcie',
      '3 pominięcia',
      '9 pominięć',
    ]);
  });
});

describe('daty i okresy', () => {
  it('doba jako data', () => {
    expect(data('2026-10-14')).toBe('14.10.2026');
    expect(dataSlownie('2026-10-14')).toBe('14 października 2026');
    expect(dataSlownie('2027-01-01')).toBe('1 stycznia 2027');
  });

  it('nagłówki okresów', () => {
    expect(etykietaOkresu(okres('tydzien', '2026-10-25'))).toBe('19–25 października 2026');
    expect(etykietaOkresu(okres('tydzien', '2026-10-01'))).toBe(
      '28 września – 4 października 2026',
    );
    expect(etykietaOkresu(okres('tydzien', '2026-01-01'))).toBe(
      '29 grudnia 2025 – 4 stycznia 2026',
    );
    expect(etykietaOkresu(okres('miesiac', '2026-10-25'))).toBe('Październik 2026');
    expect(etykietaOkresu(okres('rok', '2026-10-25'))).toBe('2026');
  });

  it('godzina przypomnienia bez sekund', () => {
    expect(przypomnienie('07:30:00')).toBe('07:30');
    expect(przypomnienie(null)).toBeNull();
  });
});

it('skrót celu z dwóch pierwszych liter', () => {
  expect(skrot('Trening siłowy')).toBe('TR');
  expect(skrot('ćwiczenia')).toBe('ĆW');
  expect(skrot('X')).toBe('X');
});
