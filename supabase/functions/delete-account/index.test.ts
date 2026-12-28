// Testy delete-account na podstawionym fetch, bez prawdziwego Supabase (C4: id tylko z tokenu).
// Uruchomienie z tego folderu: `npx deno test --allow-env` (wdrożenie bierze tylko index.ts).
import assert from 'node:assert/strict';
const assertEquals = (a: unknown, b: unknown) => assert.deepEqual(a, b);

type Obsluga = (req: Request) => Promise<Response>;
let obsluga: Obsluga | null = null;
// deno-lint-ignore no-explicit-any
(Deno as any).serve = (h: Obsluga) => {
  obsluga = h;
  return { finished: Promise.resolve(), shutdown: () => Promise.resolve() };
};
Deno.env.set('SUPABASE_URL', 'https://projekt.supabase.co');

type Scenariusz = { getUser: number; userId?: string; deleteStatus?: number };
const wywolania: { metoda: string; url: string; auth: string | null; apikey: string | null }[] = [];
function podstaw(s: Scenariusz) {
  wywolania.length = 0;
  globalThis.fetch = (input: string | URL | Request, init?: RequestInit) => {
    const req = new Request(input, init);
    wywolania.push({
      metoda: req.method,
      url: req.url,
      auth: req.headers.get('Authorization'),
      apikey: req.headers.get('apikey'),
    });
    if (req.url.endsWith('/auth/v1/user')) {
      return Promise.resolve(
        s.getUser === 200
          ? Response.json({
            id: s.userId,
            aud: 'authenticated',
            role: 'authenticated',
            email: 'a@b.c',
            app_metadata: {},
            user_metadata: {},
            created_at: '',
          })
          : Response.json({ code: 'bad_jwt', msg: 'invalid JWT' }, { status: s.getUser }),
      );
    }
    if (req.url.includes('/auth/v1/admin/users/')) {
      const st = s.deleteStatus ?? 200;
      return Promise.resolve(
        st === 200
          ? Response.json({ id: s.userId })
          : Response.json({ msg: 'boom' }, { status: st }),
      );
    }
    return Promise.resolve(new Response('nieznany adres', { status: 404 }));
  };
}

await import('./index.ts'); // po podmianie Deno.serve, żeby złapać obsługę żądań
const wywolaj = (init: RequestInit) =>
  obsluga!(new Request('https://projekt.supabase.co/functions/v1/delete-account', init));

Deno.test('bez tokenu: 401, bez zapytań do Auth', async () => {
  Deno.env.set('SUPABASE_SECRET_KEYS', JSON.stringify({ default: 'sb_secret_x' }));
  podstaw({ getUser: 200, userId: '22222222-2222-4222-8222-222222222222' });
  const r = await wywolaj({ method: 'POST' });
  assertEquals(r.status, 401);
  assertEquals(wywolania.length, 0);
});

Deno.test('zły token albo konta już nie ma: 401', async () => {
  for (const status of [401, 403]) {
    podstaw({ getUser: status });
    const r = await wywolaj({ method: 'POST', headers: { Authorization: 'Bearer zly' } });
    assertEquals(r.status, 401);
    assertEquals(wywolania.some((w) => w.metoda === 'DELETE'), false);
  }
});

Deno.test('dobry token: usuwa konto z tokenu, nie z treści żądania', async () => {
  podstaw({ getUser: 200, userId: '11111111-1111-4111-8111-111111111111' });
  const r = await wywolaj({
    method: 'POST',
    headers: { Authorization: 'Bearer dobry', 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: 'cudze-konto', id: 'cudze-konto' }),
  });
  assertEquals(r.status, 200);
  assertEquals(await r.json(), { deleted: true });
  const del = wywolania.find((w) => w.metoda === 'DELETE')!;
  assertEquals(
    new URL(del.url).pathname,
    '/auth/v1/admin/users/11111111-1111-4111-8111-111111111111',
  );
  assertEquals(del.apikey, 'sb_secret_x');
  assertEquals(wywolania.find((w) => w.url.endsWith('/auth/v1/user'))!.auth, 'Bearer dobry');
});

Deno.test('błąd usuwania: 500', async () => {
  podstaw({ getUser: 200, userId: '22222222-2222-4222-8222-222222222222', deleteStatus: 500 });
  const r = await wywolaj({ method: 'POST', headers: { Authorization: 'Bearer dobry' } });
  assertEquals(r.status, 500);
});

Deno.test('awaria Auth przy sprawdzaniu tokenu: 500, nie 401', async () => {
  podstaw({ getUser: 503 });
  const r = await wywolaj({ method: 'POST', headers: { Authorization: 'Bearer dobry' } });
  assertEquals(r.status, 500);
});

Deno.test('starsza zmienna SUPABASE_SERVICE_ROLE_KEY też działa', async () => {
  Deno.env.delete('SUPABASE_SECRET_KEYS');
  Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'stary-klucz');
  podstaw({ getUser: 200, userId: '22222222-2222-4222-8222-222222222222' });
  const r = await wywolaj({ method: 'POST', headers: { Authorization: 'Bearer dobry' } });
  assertEquals(r.status, 200);
  assertEquals(wywolania.find((w) => w.metoda === 'DELETE')!.apikey, 'stary-klucz');
});

Deno.test('bez klucza serwisowego: 500', async () => {
  Deno.env.delete('SUPABASE_SERVICE_ROLE_KEY');
  podstaw({ getUser: 200, userId: '22222222-2222-4222-8222-222222222222' });
  const r = await wywolaj({ method: 'POST', headers: { Authorization: 'Bearer dobry' } });
  assertEquals(r.status, 500);
});

Deno.test('wyjątek z biblioteki (np. id spoza UUID): 500 w JSON', async () => {
  Deno.env.set('SUPABASE_SECRET_KEYS', JSON.stringify({ default: 'sb_secret_x' }));
  podstaw({ getUser: 200, userId: 'nie-uuid' });
  const r = await wywolaj({ method: 'POST', headers: { Authorization: 'Bearer dobry' } });
  assertEquals(r.status, 500);
  assertEquals(await r.json(), { error: 'server_error' });
});

Deno.test('GET: 405, OPTIONS: CORS', async () => {
  assertEquals((await wywolaj({ method: 'GET' })).status, 405);
  const o = await wywolaj({ method: 'OPTIONS' });
  assertEquals(o.status, 200);
  await o.text();
});
