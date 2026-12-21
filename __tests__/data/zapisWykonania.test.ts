// Kontrakt I02-F09 (SWS 3.3) na prawdziwym kliencie Supabase. Serwer udaje podstawiony fetch,
// a przypadki odpowiadają próbom T06 01, T07 01 i T07 03–05 z kart BYT 06 i 07.
import { zapiszWykonanie } from '@/data/goals';
import { isNetworkError } from '@/logic/authErrors';

const mockFetch = jest.fn();
jest.mock('@/data/supabase', () => ({
  supabase: jest
    .requireActual('@supabase/supabase-js')
    .createClient('http://sit1.test', 'anon', {
      global: { fetch: (...a: unknown[]) => mockFetch(...a) },
      auth: { persistSession: false, autoRefreshToken: false },
    }),
}));

const WIERSZ = {
  id: 'w1',
  goal_id: 'cel',
  day: '2026-10-25',
  type: 'done',
  created_at: '2026-10-25T07:42:10Z',
};
const zapisz = () => zapiszWykonanie('ola', 'cel', '2026-10-25');
const odpowiedz = (status: number, tresc: string) =>
  mockFetch.mockResolvedValueOnce(new Response(tresc, { status }));
const blad = (code: string) => JSON.stringify({ code, message: '', details: null, hint: null });

beforeEach(() => mockFetch.mockReset());

it('T06 01: 201 z zapisanym wierszem to sukces, a żądanie prosi o ten wiersz', async () => {
  odpowiedz(201, JSON.stringify(WIERSZ));
  await expect(zapisz()).resolves.toBeUndefined();
  const [, zadanie] = mockFetch.mock.calls[0];
  expect(zadanie.method).toBe('POST');
  expect(new Headers(zadanie.headers).get('Prefer')).toContain('return=representation');
});

it.each([
  ['pusty obiekt', '{}'],
  ['pusta treść', ''],
  ['bez id', JSON.stringify({ ...WIERSZ, id: undefined })],
  ['bez created_at', JSON.stringify({ ...WIERSZ, created_at: undefined })],
  ['inny cel', JSON.stringify({ ...WIERSZ, goal_id: 'inny' })],
  ['inna doba', JSON.stringify({ ...WIERSZ, day: '2026-10-24' })],
  ['pominięcie', JSON.stringify({ ...WIERSZ, type: 'missed' })],
  ['ucięty JSON', '{"id":"w1","goal_'],
])('T07 04: 201 bez potwierdzonego wpisu (%s) to błąd, nie sukces', async (_, tresc) => {
  odpowiedz(201, tresc);
  await expect(zapisz()).rejects.toBeTruthy();
  expect(mockFetch).toHaveBeenCalledTimes(1); // zapisu nie ponawiamy sami (I04)
});

it('T07 05: 409 z kodem 23505 to sukces, bo wcześniejsza próba dotarła do bazy', async () => {
  odpowiedz(409, blad('23505'));
  await expect(zapisz()).resolves.toBeUndefined();
});

it.each([
  [400, '22P02'],
  [403, '42501'],
  [409, '23503'],
])('T07 03: %i z kodem %s to błąd bez ponowienia', async (status, code) => {
  odpowiedz(status, blad(code));
  await expect(zapisz()).rejects.toMatchObject({ code });
  expect(mockFetch).toHaveBeenCalledTimes(1);
});

it('T07 01: brak sieci to błąd połączenia', async () => {
  mockFetch.mockRejectedValueOnce(new TypeError('Network request failed'));
  const e = await zapisz().catch((x: unknown) => x);
  expect(isNetworkError(e)).toBe(true);
});
