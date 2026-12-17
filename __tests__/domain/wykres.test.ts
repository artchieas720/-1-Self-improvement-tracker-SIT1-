import type { Wpis } from '@/domain/postep';
import { seriaCelu } from '@/domain/wykres';
import { wskaznikCelu } from '@/domain/wskaznik';

const WPISY: Wpis[] = [
  { day: '2026-10-01', type: 'done' },
  { day: '2026-10-02', type: 'missed' },
  { day: '2026-10-03', type: 'done' },
];

describe('seriaCelu', () => {
  it('liczy wartość na koniec każdej doby i oznacza pominięcia', () => {
    const s = seriaCelu(WPISY, '2026-10-01', '2026-10-04', false, '2026-10-01');
    expect(s.map((x) => x.day)).toEqual(['2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04']);
    expect(s[0].wartosc).toBeCloseTo(wskaznikCelu(1, 0));
    expect(s[1]).toEqual({ day: '2026-10-02', wartosc: wskaznikCelu(1, 1), pominiecie: true });
    expect(s[2].wartosc).toBeCloseTo(wskaznikCelu(2, 1));
    expect(s[3]).toEqual({ day: '2026-10-04', wartosc: wskaznikCelu(2, 1), pominiecie: false });
  });

  it('obcina do od, ale liczy od początku celu', () => {
    const s = seriaCelu(WPISY, '2026-10-01', '2026-10-04', false, '2026-10-03');
    expect(s.map((x) => x.day)).toEqual(['2026-10-03', '2026-10-04']);
    expect(s[0].wartosc).toBeCloseTo(wskaznikCelu(2, 1));
  });

  it('zaczyna od createdOn, gdy od jest wcześniejsze', () => {
    expect(seriaCelu([], '2026-10-04', '2026-10-04', false, '2026-09-01')).toEqual([
      { day: '2026-10-04', wartosc: 100, pominiecie: false },
    ]);
  });

  it('dziś bierze todayDone, nie wpis z bazy', () => {
    const z = seriaCelu(WPISY, '2026-10-01', '2026-10-04', true, '2026-10-04');
    expect(z[0].wartosc).toBeCloseTo(wskaznikCelu(3, 1));
    const bez = seriaCelu(
      [...WPISY, { day: '2026-10-04', type: 'done' }],
      '2026-10-01',
      '2026-10-04',
      false,
      '2026-10-04',
    );
    expect(bez[0].wartosc).toBeCloseTo(wskaznikCelu(2, 1));
  });
});
