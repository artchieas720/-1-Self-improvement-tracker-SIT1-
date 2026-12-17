// Uzgadnianie przypomnień na atrapie INotificationService (F18–F20, kryteria C3 z SPRINT_C.md).
import type {
  IMagazynPrzypomnien,
  INotificationService,
  MapaPrzypomnien,
  Przypomnienie,
} from '@/domain/przypomnienia';
import { kolejka, uzgodnij, wyczysc } from '@/logic/przypomnienia';

function atrapa({ bledyPlanowania = 0, opoznienieMs = 0 } = {}) {
  const system = new Map<string, Przypomnienie>();
  let bledy = bledyPlanowania;
  const czekania: number[] = [];
  const odstep = () => new Promise((k) => setTimeout(k, opoznienieMs));
  const usluga: INotificationService = {
    zaplanowane: async () => [...system.keys()],
    async zaplanuj(p) {
      await odstep();
      if (bledy > 0) {
        bledy--;
        throw new Error('planowanie nie wyszło');
      }
      system.set(p.id, p);
    },
    async anuluj(id) {
      system.delete(id);
    },
    async anulujWszystkie() {
      system.clear();
    },
    zgoda: async () => 'jest',
    poprosOZgode: async () => 'jest',
    poDotknieciu: () => () => undefined,
  };
  let mapa: MapaPrzypomnien = {};
  const magazyn: IMagazynPrzypomnien = {
    odczytaj: async () => mapa,
    zapisz: async (m) => void (mapa = m),
  };
  const czekaj = async (ms: number) => void czekania.push(ms);
  return { usluga, magazyn, system, czekania, czekaj, mapa: () => mapa };
}

const cel = (goal_id: string, reminder_time: string | null, name = `Cel ${goal_id}`) => ({
  goal_id,
  name,
  reminder_time,
});

describe('uzgadnianie przypomnień', () => {
  it('start: brakujące dodane, zbędne usunięte', async () => {
    const a = atrapa();
    await uzgodnij([cel('A', '07:30:00'), cel('B', '18:00:00')], a.usluga, a.magazyn, a.czekaj);
    expect([...a.system.keys()]).toEqual(['przypomnienie-A', 'przypomnienie-B']);

    // B usunięty, C dodany, A bez godziny
    await uzgodnij([cel('A', null), cel('C', '21:30:00')], a.usluga, a.magazyn, a.czekaj);
    expect([...a.system.keys()]).toEqual(['przypomnienie-C']);
    expect(Object.keys(a.mapa())).toEqual(['C']);
  });

  it('po 10 zmianach godziny zostaje dokładnie 1 powiadomienie celu, na ostatnią godzinę', async () => {
    const a = atrapa();
    for (let h = 10; h < 20; h++) {
      await uzgodnij([cel('A', `${h}:15:00`)], a.usluga, a.magazyn, a.czekaj);
      expect(a.system.size).toBe(1);
    }
    expect(a.system.get('przypomnienie-A')?.godzina).toBe('19:15');
  });

  it('10 zmian naraz w kolejce też daje 1 powiadomienie', async () => {
    const a = atrapa({ opoznienieMs: 1 });
    const wKolejce = kolejka();
    await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        wKolejce(() => uzgodnij([cel('A', `0${i}:00:00`)], a.usluga, a.magazyn, a.czekaj)),
      ),
    );
    expect([...a.system.values()].map((p) => p.godzina)).toEqual(['09:00']);
  });

  it('zmiana nazwy celu zmienia treść powiadomienia', async () => {
    const a = atrapa();
    await uzgodnij([cel('A', '07:30', 'Bieganie')], a.usluga, a.magazyn, a.czekaj);
    await uzgodnij([cel('A', '07:30', 'Bieganie 5 km')], a.usluga, a.magazyn, a.czekaj);
    expect(a.system.get('przypomnienie-A')?.nazwa).toBe('Bieganie 5 km');
  });

  it('błąd planowania: 3 ponowienia po 1, 2 i 4 s, potem cel na liście nieudanych', async () => {
    const a = atrapa({ bledyPlanowania: 4 });
    const w = await uzgodnij([cel('A', '07:30')], a.usluga, a.magazyn, a.czekaj);
    expect(a.czekania).toEqual([1000, 2000, 4000]);
    expect(w.nieudane).toEqual(['A']);
    expect(a.system.size).toBe(0);
    expect(a.mapa()).toEqual({});

    // następny start próbuje znowu
    const ponownie = await uzgodnij([cel('A', '07:30')], a.usluga, a.magazyn, a.czekaj);
    expect(ponownie.nieudane).toEqual([]);
    expect([...a.system.keys()]).toEqual(['przypomnienie-A']);
  });

  it('udane ponowienie po dwóch błędach nie zgłasza problemu', async () => {
    const a = atrapa({ bledyPlanowania: 2 });
    const w = await uzgodnij([cel('A', '07:30')], a.usluga, a.magazyn, a.czekaj);
    expect(w.nieudane).toEqual([]);
    expect(a.czekania).toEqual([1000, 2000]);
  });

  it('nieudany odczyt z systemu: nic nie zmienia, cele z godziną są nieudane', async () => {
    const a = atrapa();
    a.usluga.zaplanowane = async () => {
      throw new Error('brak dostępu');
    };
    const w = await uzgodnij([cel('A', '07:30'), cel('B', null)], a.usluga, a.magazyn, a.czekaj);
    expect(w.nieudane).toEqual(['A']);
    expect(a.czekania).toEqual([1000, 2000, 4000]);
  });

  it('nieudane anulowanie nie przerywa planowania pozostałych', async () => {
    const a = atrapa();
    await uzgodnij([cel('A', '07:30'), cel('B', '08:00')], a.usluga, a.magazyn, a.czekaj);
    a.usluga.anuluj = async () => {
      throw new Error('nie wyszło');
    };
    const w = await uzgodnij([cel('B', '08:00'), cel('C', '09:00')], a.usluga, a.magazyn, a.czekaj);
    expect(w.nieudane).toEqual([]);
    expect(a.system.has('przypomnienie-C')).toBe(true);
  });

  it('wylogowanie i usunięcie konta: żadnych przypomnień, pusta mapa', async () => {
    const a = atrapa();
    await uzgodnij([cel('A', '07:30'), cel('B', '08:00')], a.usluga, a.magazyn, a.czekaj);
    await wyczysc(a.usluga, a.magazyn, a.czekaj);
    expect(a.system.size).toBe(0);
    expect(a.mapa()).toEqual({});
  });
});

describe('kolejka', () => {
  it('zadania idą po kolei, także po błędzie poprzedniego', async () => {
    const wKolejce = kolejka();
    const slad: string[] = [];
    const zadanie =
      (nazwa: string, ms: number, blad = false) =>
      () =>
        new Promise<string>((ok, nie) =>
          setTimeout(() => {
            slad.push(nazwa);
            if (blad) nie(new Error(nazwa));
            else ok(nazwa);
          }, ms),
        );
    const wyniki = await Promise.allSettled([
      wKolejce(zadanie('pierwsze', 5, true)),
      wKolejce(zadanie('drugie', 1)),
      wKolejce(zadanie('trzecie', 0)),
    ]);
    expect(slad).toEqual(['pierwsze', 'drugie', 'trzecie']);
    expect(wyniki.map((w) => w.status)).toEqual(['rejected', 'fulfilled', 'fulfilled']);
  });
});
