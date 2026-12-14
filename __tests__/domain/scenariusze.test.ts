// README „Dane testowe” – stany 0, A0, A, A+S2, A+S5, 4 z 4, C (konto Ola).
import { brakujaceDoby } from '@/domain/doba';
import { nasycenie } from '@/domain/nasycenie';
import { delta, round1, wskaznikCelu, wskaznikOgolny } from '@/domain/wskaznik';
import { CELE, type Cel, cofnij, podsumuj, WPISY_A0, type Wpis, zalicz } from './ola.fixture';

const DZIS = '2026-10-25';
const wszystkieCele = Object.values(CELE);

function stan(wpisy: Wpis[], dzis = DZIS) {
  const s = podsumuj(wpisy);
  return {
    ogolny: wskaznikOgolny(s.W, s.P),
    kolory: nasycenie(wszystkieCele, s.dniZWykonaniem, dzis),
    cel: (c: Cel) => round1(wskaznikCelu(s.w(c), s.p(c))),
    W: s.W,
    P: s.P,
  };
}

describe('dane testowe Oli', () => {
  it('0: nowe konto 14.10 – 100,0 pkt, Kolory 0%', () => {
    expect(round1(wskaznikOgolny(0, 0))).toBe(100.0);
    expect(nasycenie([CELE.ES], [], '2026-10-14')).toBe(0);
  });

  it('A0: 25.10 rano – 109,3 pkt (W 18, P 9), Kolory 39%, ES 107,2', () => {
    const a0 = stan(WPISY_A0);
    expect([a0.W, a0.P]).toEqual([18, 9]);
    expect(round1(a0.ogolny)).toBe(109.3);
    expect(a0.kolory).toBe(39);
    expect(a0.cel('ES')).toBe(107.2);
  });

  it('A0 + ES (T05-01): ES 108,3, ogólny 110,4, Kolory 44%', () => {
    const s = stan(zalicz(WPISY_A0, DZIS, 'ES'));
    expect(s.cel('ES')).toBe(108.3);
    expect(round1(s.ogolny)).toBe(110.4);
    expect(s.kolory).toBe(44);
  });

  const WPISY_A = zalicz(WPISY_A0, DZIS, 'ES', 'CZ');

  it('A: 2 z 4 – 111,5 pkt (+2,2 pkt dziś), Kolory 44%, ES 108,3, CZ 105,1, TR 98,0, ME 100,0', () => {
    const a = stan(WPISY_A);
    expect(round1(a.ogolny)).toBe(111.5);
    expect(delta(stan(WPISY_A0).ogolny, a.ogolny)).toBe(2.2);
    expect(a.kolory).toBe(44);
    expect([a.cel('ES'), a.cel('CZ'), a.cel('TR'), a.cel('ME')]).toEqual([108.3, 105.1, 98.0, 100.0]);
  });

  it('A + S2: zaliczony TR – TR 99,0, ogólny 112,6, Kolory 44%', () => {
    const s = stan(zalicz(WPISY_A, DZIS, 'TR'));
    expect(s.cel('TR')).toBe(99.0);
    expect(round1(s.ogolny)).toBe(112.6);
    expect(s.kolory).toBe(44);
  });

  // README podawało CZ 104,1, ale CZ (w 5, p 1) = 104,049995… → 104,0 (zaokrąglenie z „104,05”).
  // Innej pary nie ma: wpisy 20–24.10 są obowiązkowe, a 21.10 to pominięcie.
  it('A + S5: cofnięte CZ – CZ 104,0, ogólny 110,4, Kolory 44%', () => {
    const s = stan(cofnij(WPISY_A, DZIS, 'CZ'));
    expect(s.cel('CZ')).toBe(104.0);
    expect(round1(s.ogolny)).toBe(110.4);
    expect(s.kolory).toBe(44);
  });

  const WPISY_4Z4 = zalicz(WPISY_A0, DZIS, 'ES', 'TR', 'CZ', 'ME');

  it('25.10, 4 z 4 – ogólny 113,7', () => {
    expect(round1(stan(WPISY_4Z4).ogolny)).toBe(113.7);
  });

  it('C: 29.10, po 3 dobach bez zaliczeń – 100,8 pkt, ES 105,0, Kolory 35% (minimum 22%)', () => {
    const dzisC = '2026-10-29';
    const pominiecia: Wpis[] = (Object.keys(CELE) as Cel[]).flatMap((goal) =>
      brakujaceDoby(
        CELE[goal],
        WPISY_4Z4.filter((w) => w.goal === goal),
        dzisC,
      ).map((day) => ({ goal, day, type: 'missed' as const })),
    );
    expect(pominiecia).toHaveLength(12); // 26, 27, 28.10 × 4 cele

    const c = stan([...WPISY_4Z4, ...pominiecia], dzisC);
    expect(round1(c.ogolny)).toBe(100.8);
    expect(c.cel('ES')).toBe(105.0);
    expect(c.kolory).toBe(35);

    const dniZWykonaniem = podsumuj(WPISY_4Z4).dniZWykonaniem;
    expect(nasycenie(wszystkieCele, dniZWykonaniem, '2027-01-31')).toBe(22);
  });
});
