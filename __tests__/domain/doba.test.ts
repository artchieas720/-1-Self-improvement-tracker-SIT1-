import { brakujaceDoby, dobaLokalna, dodajDni } from '@/domain/doba';

describe('dodajDni', () => {
  it('przechodzi przez koniec miesiąca, roku i zmianę czasu', () => {
    expect(dodajDni('2026-10-31', 1)).toBe('2026-11-01');
    expect(dodajDni('2026-12-31', 1)).toBe('2027-01-01');
    expect(dodajDni('2026-10-24', 2)).toBe('2026-10-26');
    expect(dodajDni('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('dobaLokalna – strefa telefonu, zmiana czasu 25.10.2026 (R10, R13)', () => {
  const tz = process.env.TZ;
  beforeAll(() => {
    process.env.TZ = 'Europe/Warsaw';
  });
  afterAll(() => {
    process.env.TZ = tz;
  });

  it('00:30 czasu letniego to już nowa doba, choć w UTC jest poprzedni dzień', () => {
    expect(dobaLokalna(new Date('2026-10-24T22:30:00Z'))).toBe('2026-10-25');
  });

  it('po zmianie czasu (UTC+1) północ przesuwa się o godzinę', () => {
    expect(dobaLokalna(new Date('2026-10-25T22:59:00Z'))).toBe('2026-10-25');
    expect(dobaLokalna(new Date('2026-10-25T23:00:00Z'))).toBe('2026-10-26');
  });
});

describe('brakujaceDoby (F11)', () => {
  const cel = { created_on: '2026-10-14' };

  it('dzień utworzenia i dzisiejsza doba nie są pominięciami', () => {
    expect(brakujaceDoby(cel, [], '2026-10-14')).toEqual([]);
    expect(brakujaceDoby(cel, [], '2026-10-15')).toEqual([]);
    expect(brakujaceDoby(cel, [], '2026-10-17')).toEqual(['2026-10-15', '2026-10-16']);
  });

  it('pomija doby, które mają już wpis (done albo missed) – idempotentnie', () => {
    const wpisy = [{ day: '2026-10-15' }, { day: '2026-10-16' }];
    expect(brakujaceDoby(cel, wpisy, '2026-10-18')).toEqual(['2026-10-17']);
    const poUzupelnieniu = [...wpisy, { day: '2026-10-17' }];
    expect(brakujaceDoby(cel, poUzupelnieniu, '2026-10-18')).toEqual([]);
  });

  it('uzupełnia wiele dni bez uruchamiania aplikacji, także przez zmianę czasu', () => {
    expect(brakujaceDoby({ created_on: '2026-10-23' }, [], '2026-10-28')).toEqual([
      '2026-10-24',
      '2026-10-25',
      '2026-10-26',
      '2026-10-27',
    ]);
  });
});
