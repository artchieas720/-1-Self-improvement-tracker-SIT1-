// Konto demonstracyjne Ola (README „Dane testowe”) do stanu A0: 25.10.2026 rano, nic nie zaliczone.
// Wpisy dobrane tak, żeby dawały liczby z README: ES (9,2), TR (3,5), CZ (5,1), ME (1,1) → W 18, P 9;
// doby bez żadnego zaliczenia: 17.10 i 21.10.
import type { Doba } from '@/domain/doba';

export type Wpis = { goal: Cel; day: Doba; type: 'done' | 'missed' };
export type Cel = 'ES' | 'TR' | 'CZ' | 'ME';

export const CELE: Record<Cel, { created_on: Doba }> = {
  ES: { created_on: '2026-10-14' },
  TR: { created_on: '2026-10-16' },
  CZ: { created_on: '2026-10-19' },
  ME: { created_on: '2026-10-23' },
};

const dni = (type: Wpis['type'], goal: Cel, ...d: number[]): Wpis[] =>
  d.map((n) => ({ goal, type, day: `2026-10-${n}` }));

export const WPISY_A0: Wpis[] = [
  ...dni('done', 'ES', 14, 15, 16, 18, 19, 20, 22, 23, 24),
  ...dni('missed', 'ES', 17, 21),
  ...dni('done', 'TR', 18, 20, 23),
  ...dni('missed', 'TR', 17, 19, 21, 22, 24),
  ...dni('done', 'CZ', 19, 20, 22, 23, 24),
  ...dni('missed', 'CZ', 21),
  ...dni('done', 'ME', 23),
  ...dni('missed', 'ME', 24),
];

export const zalicz = (wpisy: Wpis[], day: Doba, ...cele: Cel[]): Wpis[] => [
  ...wpisy,
  ...cele.map((goal) => ({ goal, day, type: 'done' as const })),
];

export const cofnij = (wpisy: Wpis[], day: Doba, cel: Cel): Wpis[] =>
  wpisy.filter((w) => !(w.goal === cel && w.day === day && w.type === 'done'));

const licz = (wpisy: Wpis[], type: Wpis['type']) => wpisy.filter((w) => w.type === type).length;

/** To, co aplikacja dostanie z get_goals_summary + get_daily_done_days, przeliczone na liczniki. */
export function podsumuj(wpisy: Wpis[]) {
  const celu = (c: Cel) => wpisy.filter((w) => w.goal === c);
  return {
    W: licz(wpisy, 'done'),
    P: licz(wpisy, 'missed'),
    w: (c: Cel) => licz(celu(c), 'done'),
    p: (c: Cel) => licz(celu(c), 'missed'),
    dniZWykonaniem: [...new Set(wpisy.filter((w) => w.type === 'done').map((w) => w.day))],
  };
}
