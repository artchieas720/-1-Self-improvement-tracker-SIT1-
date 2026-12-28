// Przykłady z ekranu pomocy (ICK 16) muszą zgadzać się z tym, co liczy aplikacja.
import { nasycenie } from '@/domain/nasycenie';
import { wskaznikCelu, wskaznikOgolny } from '@/domain/wskaznik';
import { liczba } from '@/ui/format';
import { S } from '@/ui/strings.pl';

describe('pomoc „Jak liczymy postęp”', () => {
  it('przykład celu: 10 wykonań i 2 pominięcia', () => {
    expect(S.HELP_GOAL_EXAMPLE).toContain(`${liczba(wskaznikCelu(10, 2))} pkt`);
  });

  it('przykład wskaźnika ogólnego: 20 wykonań i 9 pominięć', () => {
    expect(S.HELP_OVERALL_EXAMPLE).toContain(`${liczba(wskaznikOgolny(20, 9))} pkt`);
  });

  it('Kolory: +5 raz na dobę, −3 za dobę bez zaliczenia, nie poniżej połowy maksimum', () => {
    const cel = [{ created_on: '2026-10-01' }];
    // dwa zaliczenia tego samego dnia to nadal +5
    expect(nasycenie(cel, ['2026-10-01'], '2026-10-01')).toBe(5);
    expect(nasycenie(cel, ['2026-10-01', '2026-10-02'], '2026-10-03')).toBe(10);
    // 10 dób z zaliczeniem to 50%, potem przerwa: −3 za dobę, ale nie mniej niż połowa z 50%
    const dziesiec = Array.from(
      { length: 10 },
      (_, i) => `2026-10-${String(i + 1).padStart(2, '0')}`,
    );
    expect(nasycenie(cel, dziesiec, '2026-10-30')).toBe(25);
    expect(S.HELP_SATURATION.join(' ')).toMatch(/\+5 punktów procentowych raz na dobę/);
    expect(S.HELP_SATURATION.join(' ')).toMatch(/−3 punkty procentowe/);
    expect(S.HELP_SATURATION.join(' ')).toMatch(/połowy najwyższego poziomu/);
  });
});
