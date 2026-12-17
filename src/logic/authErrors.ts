import { FunctionsFetchError, isAuthError, isAuthRetryableFetchError } from '@supabase/supabase-js';

import { S } from '@/ui/strings.pl';

export function isNetworkError(error: unknown): boolean {
  return (
    isAuthRetryableFetchError(error) ||
    // Edge Function (delete-account): brak sieci albo przekroczony limit 10 s
    error instanceof FunctionsFetchError ||
    (error instanceof TypeError && error.message.includes('Network request failed')) ||
    // zapytania do tabel: postgrest-js daje pusty kod, gdy odpowiedź w ogóle nie przyszła
    (error as { code?: unknown } | null)?.code === ''
  );
}

export function komunikatBleduAuth(error: unknown): string {
  if (isNetworkError(error)) return S.ERROR_NETWORK;
  const code = isAuthError(error) ? error.code : undefined;
  switch (code) {
    case 'invalid_credentials':
      return S.ERROR_BAD_CREDENTIALS;
    case 'user_already_exists':
    case 'email_exists':
      return S.ERROR_EMAIL_TAKEN;
    case 'email_address_invalid':
      return S.ERROR_EMAIL_INVALID;
    case 'weak_password':
      return S.ERROR_PASSWORD_SHORT;
    default:
      return S.ERROR_UNKNOWN;
  }
}
