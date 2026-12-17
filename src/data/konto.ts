// Usunięcie konta (F04, I01): wywołanie Edge Function delete-account. Klucz serwisowy jest tylko
// w funkcji; aplikacja wysyła wyłącznie swój token, a funkcja bierze z niego, kogo usunąć.
import { FunctionsHttpError, isAuthApiError } from '@supabase/supabase-js';

import { supabase } from '@/data/supabase';

/**
 * Konto zostało usunięte, ale odpowiedź zginęła: ponowienie dostaje wtedy 401. Sprawdzamy, czy
 * użytkownik jeszcze istnieje, żeby nie pokazywać w kółko błędu dla konta, którego już nie ma.
 */
async function kontaJuzNieMa() {
  const { error } = await supabase.auth.getUser();
  return isAuthApiError(error) && [401, 403, 404].includes(error.status);
}

export async function usunKonto() {
  // limit 10 s jak przy innych żądaniach (I04); własny sygnał wyłącza limit z fetchZLimitem
  const { error } = await supabase.functions.invoke('delete-account', {
    method: 'POST',
    timeout: 10_000,
  });
  if (!error) return;
  if (
    error instanceof FunctionsHttpError &&
    error.context.status === 401 &&
    (await kontaJuzNieMa())
  )
    return;
  throw error;
}
