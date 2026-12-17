import type { Doba } from '@/domain/doba';
import { round1 } from '@/domain/wskaznik';

/** „111,5” – jedno miejsce po przecinku (F12 kryt. 3). */
export const liczba = (x: number) => round1(x).toFixed(1).replace('.', ',');

export const pkt = (x: number) => `${liczba(x)} pkt`;

/** „+2,2 pkt” / „−1,0 pkt”. */
export const zmianaPkt = (x: number) => `${x < 0 ? '−' : '+'}${pkt(Math.abs(x))}`;

export const godzina = (d: Date) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** „14.10.2026” z doby „2026-10-14”. */
export const data = (doba: Doba) => doba.split('-').reverse().join('.');

/** Godzina przypomnienia z kolumny `time` („07:30:00” → „07:30”). */
export const przypomnienie = (reminder: string | null) => reminder?.slice(0, 5) ?? null;
