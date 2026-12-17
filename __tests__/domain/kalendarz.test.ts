import { stanDnia, tygodnieMiesiaca } from '@/domain/kalendarz';

describe('tygodnieMiesiaca', () => {
  it('październik 2026 zaczyna się w czwartek', () => {
    const t = tygodnieMiesiaca('2026-10-01', '2026-10-31');
    expect(t).toHaveLength(5);
    expect(t.every((w) => w.length === 7)).toBe(true);
    expect(t[0].slice(0, 3)).toEqual([null, null, null]);
    expect(t[0][3]).toBe('2026-10-01');
    expect(t[4][5]).toBe('2026-10-31');
    expect(t[4][6]).toBeNull();
  });
  it('miesiąc zaczynający się w niedzielę (listopad 2026) ma 6 pustych pól z przodu', () => {
    const t = tygodnieMiesiaca('2026-11-01', '2026-11-30');
    expect(t[0]).toEqual([null, null, null, null, null, null, '2026-11-01']);
    expect(t.flat().filter(Boolean)).toHaveLength(30);
  });
  it('luty 2027 mieści się w czterech pełnych tygodniach', () => {
    expect(tygodnieMiesiaca('2027-02-01', '2027-02-28')).toHaveLength(4);
  });
});

describe('stanDnia', () => {
  const cele = [
    { goal_id: 'a', created_on: '2026-10-01' },
    { goal_id: 'b', created_on: '2026-10-10' },
  ];
  const wpisy = [
    { goal_id: 'a', day: '2026-10-12', type: 'done' as const },
    { goal_id: 'a', day: '2026-10-13', type: 'missed' as const },
    { goal_id: 'b', day: '2026-10-13', type: 'missed' as const },
    { goal_id: 'a', day: '2026-10-14', type: 'missed' as const },
  ];
  const dzis = '2026-10-20';
  it('wykonany, gdy jest choć jedno wykonanie', () => {
    expect(stanDnia('2026-10-12', wpisy, cele, dzis)).toEqual({
      rodzaj: 'wykonany',
      wykonane: 1,
      wszystkie: 2,
    });
  });
  it('pominięty, gdy wszystkie cele mają pominięcie', () => {
    expect(stanDnia('2026-10-13', wpisy, cele, dzis).rodzaj).toBe('pominiety');
  });
  it('brak, gdy część celów bez wpisu i brak wykonań', () => {
    expect(stanDnia('2026-10-14', wpisy, cele, dzis).rodzaj).toBe('brak');
  });
  it('brak przed utworzeniem celu i w przyszłości', () => {
    expect(stanDnia('2026-09-30', wpisy, cele, dzis)).toEqual({
      rodzaj: 'brak',
      wykonane: 0,
      wszystkie: 0,
    });
    expect(stanDnia('2026-10-21', wpisy, cele, dzis).rodzaj).toBe('brak');
  });
  it('filtr celu', () => {
    expect(stanDnia('2026-10-14', wpisy, cele, dzis, 'a').rodzaj).toBe('pominiety');
    expect(stanDnia('2026-10-11', wpisy, cele, dzis, 'b').wszystkie).toBe(1);
  });
});
