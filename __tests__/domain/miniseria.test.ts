import { miniSeria } from '@/domain/miniseria';
import { wskaznikCelu } from '@/domain/wskaznik';

describe('miniSeria', () => {
  it('idzie wstecz od dzisiejszego stanu', () => {
    const s = miniSeria(3, 1, true, [{ day: '2026-12-18', type: 'missed' }], '2026-12-19', 3);
    expect(s).toHaveLength(3);
    expect(s[2]).toBeCloseTo(wskaznikCelu(3, 1));
    expect(s[1]).toBeCloseTo(wskaznikCelu(2, 1)); // koniec wczoraj: bez dzisiejszego done
    expect(s[0]).toBeCloseTo(wskaznikCelu(2, 0)); // koniec przedwczoraj: bez wczorajszego missed
  });
  it('bez wpisów daje linię poziomą', () => {
    const s = miniSeria(0, 0, false, [], '2026-12-19', 4);
    expect(s.every((v) => v === 100)).toBe(true);
  });
});
