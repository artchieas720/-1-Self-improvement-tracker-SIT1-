// delete-account (F04, I01, NF08; ekran 15): trwałe usunięcie konta zalogowanego użytkownika.
// Cele i wpisy usuwa kaskada w bazie (goals.user_id → auth.users, entries → goals).
//
// Kogo usuwamy, wynika WYŁĄCZNIE ze sprawdzonego tokenu z nagłówka Authorization. Funkcja nie czyta
// żadnego id z treści żądania, więc nie da się nią usunąć cudzego konta.
//
// Odpowiedzi: 200 usunięto, 401 brak lub zły token (także gdy konta już nie ma), 500 błąd.
// Wgranie: `npx supabase functions deploy delete-account` (robi Filip). verify_jwt zostaje
// domyślnie włączone, więc platforma odrzuca żądania bez ważnego tokenu jeszcze przed tym kodem.
import { createClient } from '@supabase/supabase-js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const odpowiedz = (status: number, tresc: Record<string, unknown>) =>
  new Response(JSON.stringify(tresc), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });

/**
 * Klucz serwisowy ze zmiennych środowiskowych funkcji, które Supabase ustawia sam:
 * SUPABASE_SECRET_KEYS (JSON, klucz „default”), a w projektach na starszych kluczach
 * SUPABASE_SERVICE_ROLE_KEY. Klucz nie trafia do aplikacji ani do repozytorium.
 */
function kluczSerwisowy(): string | null {
  const nowe = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (nowe) {
    try {
      const klucz = JSON.parse(nowe)?.default;
      if (typeof klucz === 'string' && klucz) return klucz;
    } catch {
      // niepoprawny JSON – próbujemy starszej zmiennej
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? null;
}

async function obsluz(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return odpowiedz(405, { error: 'method_not_allowed' });

  const token = req.headers.get('Authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return odpowiedz(401, { error: 'unauthorized' });

  const url = Deno.env.get('SUPABASE_URL');
  const klucz = kluczSerwisowy();
  if (!url || !klucz) {
    console.error('delete-account: brak SUPABASE_URL albo klucza serwisowego');
    return odpowiedz(500, { error: 'server_error' });
  }
  const admin = createClient(url, klucz, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Serwer Auth sprawdza podpis, ważność i to, czy konto jeszcze istnieje.
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) {
    // 4xx z serwera Auth: zły lub wygasły token albo konta już nie ma. Reszta (sieć, 5xx) to 500.
    const status = error?.status ?? 401;
    if (status >= 400 && status < 500) return odpowiedz(401, { error: 'unauthorized' });
    console.error('delete-account: getUser', status, error?.message);
    return odpowiedz(500, { error: 'server_error' });
  }

  const { error: blad } = await admin.auth.admin.deleteUser(data.user.id);
  if (blad) {
    console.error('delete-account: deleteUser', blad.status, blad.message);
    return odpowiedz(500, { error: 'server_error' });
  }
  return odpowiedz(200, { deleted: true });
}

Deno.serve(async (req) => {
  try {
    return await obsluz(req);
  } catch (e) {
    console.error('delete-account:', e);
    return odpowiedz(500, { error: 'server_error' });
  }
});
