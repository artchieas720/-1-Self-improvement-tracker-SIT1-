import { useMutation } from '@tanstack/react-query';

import { usunKonto } from '@/data/konto';
import { zamknijSesjePoUsunieciu } from '@/logic/SessionContext';

/**
 * F04. Po sukcesie sesja znika z telefonu i widać ekran powitalny; przypomnienia kasuje
 * PrzypomnieniaProvider razem z sesją. Zamknięcie sesji jest w samej mutacji, bo ekran
 * Profilu znika, zanim zdążyłby zareagować.
 */
export function useUsunKonto() {
  return useMutation({
    mutationFn: async () => {
      await usunKonto();
      await zamknijSesjePoUsunieciu();
    },
  });
}
