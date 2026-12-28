// Plan uzgodnienia przypomnień i ponawianie (F18–F20, NF10).
import { zPonowieniem } from '@/domain/ponawianie';
import {
  godzinaIMinuta,
  idPrzypomnienia,
  type MapaPrzypomnien,
  planUzgodnienia,
} from '@/domain/przypomnienia';

const ES = { goal_id: 'ES', name: 'Nauka hiszpańskiego', reminder_time: '07:30:00' };
const TR = { goal_id: 'TR', name: 'Trening siłowy', reminder_time: '18:00:00' };
const CZ = { goal_id: 'CZ', name: 'Czytanie 20 stron', reminder_time: null };

const mapaZ = (...p: [string, string, string][]): MapaPrzypomnien =>
  Object.fromEntries(
    p.map(([g, godzina, nazwa]) => [g, { id: idPrzypomnienia(g), godzina, nazwa }]),
  );

describe('plan uzgodnienia', () => {
  it('nowa instalacja: planuje cele z godziną, pomija cel bez godziny', () => {
    const plan = planUzgodnienia([ES, TR, CZ], {}, []);
    expect(plan.anuluj).toEqual([]);
    expect(plan.zaplanuj).toEqual([
      { goalId: 'ES', id: 'przypomnienie-ES', godzina: '07:30', nazwa: ES.name },
      { goalId: 'TR', id: 'przypomnienie-TR', godzina: '18:00', nazwa: TR.name },
    ]);
    expect(plan.zostaja).toEqual({});
  });

  it('bez zmian: niczego nie rusza', () => {
    const mapa = mapaZ(['ES', '07:30', ES.name], ['TR', '18:00', TR.name]);
    const plan = planUzgodnienia([ES, TR, CZ], mapa, ['przypomnienie-ES', 'przypomnienie-TR']);
    expect(plan).toEqual({ anuluj: [], zaplanuj: [], zostaja: mapa });
  });

  it('zmiana godziny albo nazwy: anuluje i planuje od nowa', () => {
    const mapa = mapaZ(['ES', '07:00', ES.name], ['TR', '18:00', 'Siłownia']);
    const plan = planUzgodnienia([ES, TR], mapa, ['przypomnienie-ES', 'przypomnienie-TR']);
    expect(plan.anuluj).toEqual(['przypomnienie-ES', 'przypomnienie-TR']);
    expect(plan.zaplanuj.map((p) => [p.goalId, p.godzina, p.nazwa])).toEqual([
      ['ES', '07:30', ES.name],
      ['TR', '18:00', TR.name],
    ]);
  });

  it('usunięty cel i wyłączona godzina: anuluje przypomnienie', () => {
    const mapa = mapaZ(['ES', '07:30', ES.name], ['CZ', '20:00', CZ.name]);
    const plan = planUzgodnienia([CZ], mapa, ['przypomnienie-ES', 'przypomnienie-CZ']);
    expect(plan.anuluj.sort()).toEqual(['przypomnienie-CZ', 'przypomnienie-ES']);
    expect(plan.zaplanuj).toEqual([]);
  });

  it('system zgubił powiadomienie: planuje je znowu', () => {
    const mapa = mapaZ(['ES', '07:30', ES.name]);
    const plan = planUzgodnienia([ES], mapa, []);
    expect(plan.zaplanuj.map((p) => p.goalId)).toEqual(['ES']);
  });

  it('nasze powiadomienie spoza mapy (np. po wyczyszczeniu danych) znika, cudze zostaje', () => {
    const plan = planUzgodnienia([], {}, ['przypomnienie-XX', 'inne-powiadomienie']);
    expect(plan.anuluj).toEqual(['przypomnienie-XX']);
  });

  it('godzina do wyzwalacza codziennego', () => {
    expect(godzinaIMinuta('07:30')).toEqual({ hour: 7, minute: 30 });
    expect(godzinaIMinuta('00:00')).toEqual({ hour: 0, minute: 0 });
  });
});

describe('ponawianie 1, 2 i 4 s', () => {
  const zegar = () => {
    const czekania: number[] = [];
    return { czekania, czekaj: async (ms: number) => void czekania.push(ms) };
  };

  it('udana pierwsza próba nie czeka', async () => {
    const z = zegar();
    await expect(zPonowieniem(async () => 'ok', undefined, z.czekaj)).resolves.toBe('ok');
    expect(z.czekania).toEqual([]);
  });

  it('po trzech błędach czwarta próba się udaje', async () => {
    const z = zegar();
    let proby = 0;
    const wynik = await zPonowieniem(
      async () => {
        if (++proby < 4) throw new Error('błąd planowania');
        return proby;
      },
      undefined,
      z.czekaj,
    );
    expect(wynik).toBe(4);
    expect(z.czekania).toEqual([1000, 2000, 4000]);
  });

  it('po czterech błędach zgłasza ostatni', async () => {
    const z = zegar();
    let proby = 0;
    await expect(
      zPonowieniem(
        async () => {
          throw new Error(`próba ${++proby}`);
        },
        undefined,
        z.czekaj,
      ),
    ).rejects.toThrow('próba 4');
    expect(z.czekania).toEqual([1000, 2000, 4000]);
  });

  it('domyślnie czeka naprawdę', async () => {
    jest.useFakeTimers();
    let proby = 0;
    const wynik = zPonowieniem(async () => {
      if (++proby < 2) throw new Error('raz');
      return 'ok';
    });
    await jest.advanceTimersByTimeAsync(1000);
    await expect(wynik).resolves.toBe('ok');
    jest.useRealTimers();
  });
});
