// Okresy statystyk (F16) i liczby kontrolne z SPRINT_C.md dla stanu A Oli (25.10.2026).
import type { Doba } from '@/domain/doba';
import { type LicznikiCelu, okres, statystykiOkresu, wykonaniaNaDzien } from '@/domain/okres';
import { CELE, type Cel, WPISY_A0, zalicz } from './ola.fixture';

const DZIS = '2026-10-25'; // niedziela, dzień zmiany czasu na zimowy
const STAN_A = zalicz(WPISY_A0, DZIS, 'ES', 'CZ');
const CELE_OLI = (Object.keys(CELE) as Cel[]).map((c) => ({
  goal_id: c,
  created_on: CELE[c].created_on,
}));

/** To, co policzy get_period_summary: liczniki każdego celu w [od, do]. */
function liczniki(od: Doba, doDnia: Doba): LicznikiCelu[] {
  return CELE_OLI.map(({ goal_id }) => {
    const w = STAN_A.filter((e) => e.goal === goal_id && e.day >= od && e.day <= doDnia);
    return {
      goal_id,
      done_count: w.filter((e) => e.type === 'done').length,
      missed_count: w.filter((e) => e.type === 'missed').length,
    };
  });
}

function tabela(rodzaj: 'tydzien' | 'miesiac', wstecz: number) {
  const o = okres(rodzaj, DZIS, wstecz);
  const s = statystykiOkresu(CELE_OLI, liczniki(o.od, o.do));
  return {
    od: o.od,
    do: o.do,
    lacznie: [s.wykonania, s.pominiecia],
    cele: Object.fromEntries(s.cele.map((c) => [c.goal_id, [c.wykonania, c.pominiecia]])),
  };
}

describe('liczby kontrolne stanu A (wykonania / pominięcia)', () => {
  it('październik 2026: 20 / 9', () => {
    expect(tabela('miesiac', 0)).toEqual({
      od: '2026-10-01',
      do: '2026-10-31',
      lacznie: [20, 9],
      cele: { ES: [10, 2], TR: [3, 5], CZ: [6, 1], ME: [1, 1] },
    });
  });

  it('tydzień 19–25.10: 15 / 7', () => {
    expect(tabela('tydzien', 0)).toEqual({
      od: '2026-10-19',
      do: '2026-10-25',
      lacznie: [15, 7],
      cele: { ES: [6, 1], TR: [2, 4], CZ: [6, 1], ME: [1, 1] },
    });
  });

  it('tydzień 12–18.10: 5 / 2, CZ i ME jeszcze bez wpisów', () => {
    expect(tabela('tydzien', 1)).toEqual({
      od: '2026-10-12',
      do: '2026-10-18',
      lacznie: [5, 2],
      cele: { ES: [4, 1], TR: [1, 1], CZ: [0, 0], ME: [0, 0] },
    });
  });

  it('wrzesień 2026: 0 / 0, a pierwszy cel powstał 14.10 (ekran 12a)', () => {
    const t = tabela('miesiac', 1);
    expect(t.lacznie).toEqual([0, 0]);
    expect(t.do < '2026-10-14').toBe(true);
    expect(statystykiOkresu(CELE_OLI, []).pierwszyCel).toBe('2026-10-14');
  });
});

describe('granice okresów', () => {
  it('tydzień zaczyna się w poniedziałek, także gdy dziś jest poniedziałek', () => {
    expect(okres('tydzien', '2026-10-19')).toMatchObject({ od: '2026-10-19', do: '2026-10-25' });
    expect(okres('tydzien', '2026-10-21')).toMatchObject({ od: '2026-10-19', do: '2026-10-25' });
  });

  it('zmiana czasu nie przesuwa granic (29.03 i 25.10.2026)', () => {
    expect(okres('tydzien', '2026-03-29')).toMatchObject({ od: '2026-03-23', do: '2026-03-29' });
    expect(okres('tydzien', '2026-03-30')).toMatchObject({ od: '2026-03-30', do: '2026-04-05' });
    expect(okres('tydzien', '2026-10-26')).toMatchObject({ od: '2026-10-26', do: '2026-11-01' });
    expect(okres('tydzien', '2026-11-01', 1)).toMatchObject({ od: '2026-10-19', do: '2026-10-25' });
  });

  it('koniec miesiąca: 30, 31, 28 i 29 dni', () => {
    expect(okres('miesiac', '2026-11-30')).toMatchObject({ od: '2026-11-01', do: '2026-11-30' });
    expect(okres('miesiac', '2026-12-31')).toMatchObject({ od: '2026-12-01', do: '2026-12-31' });
    expect(okres('miesiac', '2026-03-31', 1)).toMatchObject({ od: '2026-02-01', do: '2026-02-28' });
    expect(okres('miesiac', '2028-03-01', 1)).toMatchObject({ od: '2028-02-01', do: '2028-02-29' });
  });

  it('przełom roku', () => {
    expect(okres('tydzien', '2026-01-01')).toMatchObject({ od: '2025-12-29', do: '2026-01-04' });
    expect(okres('tydzien', '2027-01-04', 1)).toMatchObject({ od: '2026-12-28', do: '2027-01-03' });
    expect(okres('miesiac', '2027-01-15', 1)).toMatchObject({ od: '2026-12-01', do: '2026-12-31' });
    expect(okres('miesiac', '2027-01-15', 13)).toMatchObject({
      od: '2025-12-01',
      do: '2025-12-31',
    });
    expect(okres('rok', '2026-10-25')).toEqual({
      rodzaj: 'rok',
      od: '2026-01-01',
      do: '2026-12-31',
    });
    expect(okres('rok', '2026-10-25', 1)).toMatchObject({ od: '2025-01-01', do: '2025-12-31' });
  });
});

describe('statystyki okresu', () => {
  it('cel bez liczników z bazy ma 0 / 0, kolejność jak na liście celów', () => {
    const s = statystykiOkresu(CELE_OLI, [{ goal_id: 'CZ', done_count: 2, missed_count: 1 }]);
    expect(s.cele.map((c) => [c.goal_id, c.wykonania, c.pominiecia])).toEqual([
      ['ES', 0, 0],
      ['TR', 0, 0],
      ['CZ', 2, 1],
      ['ME', 0, 0],
    ]);
    expect([s.wykonania, s.pominiecia]).toEqual([2, 1]);
  });

  it('bez celów: zera i brak daty pierwszego celu', () => {
    expect(statystykiOkresu([], [])).toEqual({
      wykonania: 0,
      pominiecia: 0,
      cele: [],
      pierwszyCel: null,
    });
  });
});

describe('wykonaniaNaDzien', () => {
  const wpisy = [
    { goal_id: 'ES', day: '2026-10-19', type: 'done' },
    { goal_id: 'CZ', day: '2026-10-19', type: 'done' },
    { goal_id: 'CZ', day: '2026-10-20', type: 'missed' },
    { goal_id: 'CZ', day: '2026-10-21', type: 'done' },
  ];
  it('zlicza tylko wykonania, dzień po dniu, także puste', () => {
    const w = wykonaniaNaDzien(wpisy, '2026-10-19', '2026-10-25');
    expect(w.map((d) => d.liczba)).toEqual([2, 0, 1, 0, 0, 0, 0]);
    expect(w[6].dzien).toBe('2026-10-25');
  });
  it('filtruje po celu', () => {
    expect(wykonaniaNaDzien(wpisy, '2026-10-19', '2026-10-21', 'CZ').map((d) => d.liczba)).toEqual([
      1, 0, 1,
    ]);
  });
});
