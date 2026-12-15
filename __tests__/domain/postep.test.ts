// Zaliczenie i cofnięcie na tym, co widzi aplikacja (README „Dane testowe”, S2 i S5).
import { walidujCel } from '@/domain/cel';
import { mozeCofnac } from '@/domain/doba';
import { policz, type Postep, ustawZaliczenie } from '@/domain/postep';
import { round1 } from '@/domain/wskaznik';
import { CELE, type Cel, podsumuj, WPISY_A0 } from './ola.fixture';

const DZIS = '2026-10-25';
const a0 = podsumuj(WPISY_A0);
const A0: Postep = {
  cele: (Object.keys(CELE) as Cel[]).map((c) => ({
    goal_id: c,
    name: c,
    description: null,
    reminder_time: null,
    created_on: CELE[c].created_on,
    done_count: a0.w(c),
    missed_count: a0.p(c),
    today_done: false,
  })),
  dniZWykonaniem: a0.dniZWykonaniem,
};
const zalicz = (p: Postep, ...cele: Cel[]) =>
  cele.reduce((s, c) => ustawZaliczenie(s, c, DZIS, true), p);
const widok = (p: Postep) => {
  const w = policz(p, DZIS);
  return [round1(w.ogolny), w.zmianaDzis, w.kolory, w.zaliczone];
};

describe('zaliczenie i cofnięcie', () => {
  const A = zalicz(A0, 'ES', 'CZ');

  it('A0 → A: 111,5 pkt, +2,2 pkt dziś, Kolory 39% → 44%', () => {
    expect(widok(A0)).toEqual([109.3, 0, 39, 0]);
    expect(widok(A)).toEqual([111.5, 2.2, 44, 2]);
  });

  it('S2: zaliczony TR – 112,6 pkt, TR 98,0 → 99,0 (+1,0), Kolory bez zmian', () => {
    const s = zalicz(A, 'TR');
    expect(widok(s)).toEqual([112.6, 3.3, 44, 3]);
    const tr = policz(s, DZIS).cele.find((c) => c.goal_id === 'TR')!;
    expect([round1(tr.wskaznik), tr.zmianaDzis]).toEqual([99.0, 1.0]);
  });

  it('S5: cofnięte CZ – 110,4 pkt, Kolory 44%, bo ES zostaje', () => {
    expect(widok(ustawZaliczenie(A, 'CZ', DZIS, false))).toEqual([110.4, 1.1, 44, 1]);
  });

  it('cofnięcie wszystkich wraca dokładnie do A0, powtórzenie nic nie zmienia', () => {
    const cofniete = ['ES', 'CZ'].reduce((s, c) => ustawZaliczenie(s, c, DZIS, false), A);
    expect(cofniete).toEqual(A0);
    expect(zalicz(A, 'ES')).toEqual(A);
    expect(ustawZaliczenie(A0, 'ES', DZIS, false)).toEqual(A0);
  });

  it('nowe konto: 100,0 pkt, Kolory 0%', () => {
    expect(widok({ cele: [], dniZWykonaniem: [] })).toEqual([100, 0, 0, 0]);
  });

  it('cofnąć można tylko wpis z dzisiaj', () => {
    expect(mozeCofnac(DZIS, DZIS)).toBe(true);
    expect(mozeCofnac('2026-10-24', DZIS)).toBe(false);
  });
});

describe('walidacja celu (F05)', () => {
  const pola = { name: 'Nauka hiszpańskiego', description: '', reminder: '' };

  it('przyjmuje granice: 1 i 50 znaków, opis 300, godziny 00:00 i 23:59', () => {
    expect(walidujCel(pola)).toEqual({});
    expect(walidujCel({ ...pola, name: ' a ' })).toEqual({});
    expect(walidujCel({ ...pola, name: '🎯'.repeat(50) })).toEqual({});
    expect(walidujCel({ ...pola, description: 'x'.repeat(300), reminder: '00:00' })).toEqual({});
    expect(walidujCel({ ...pola, reminder: '23:59' })).toEqual({});
  });

  it('odrzuca pustą i za długą nazwę, za długi opis i złą godzinę', () => {
    expect(walidujCel({ ...pola, name: '   ' })).toEqual({ name: true });
    expect(walidujCel({ ...pola, name: 'x'.repeat(51) })).toEqual({ name: true });
    expect(walidujCel({ ...pola, description: 'x'.repeat(301) })).toEqual({ description: true });
    for (const reminder of ['24:00', '7:30', '07:60', 'rano'])
      expect(walidujCel({ ...pola, reminder })).toEqual({ reminder: true });
  });
});
