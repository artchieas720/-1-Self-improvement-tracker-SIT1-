import { isNetworkError } from '@/logic/authErrors';
import type { ZmianaWpisu } from '@/logic/usePostep';
import { Toast } from '@/ui/components/Toast';
import { zmianaPkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';

export type Komunikat = { zmiana: ZmianaWpisu; error?: unknown };

type CelNaEkranie = { goal_id: string; today_done: boolean; zmianaDzis: number };

/** Zapis mógł dotrzeć mimo zgubionej odpowiedzi; gdy odczyt to pokaże, błąd zmienia się w potwierdzenie. */
export function niezapisany(komunikat: Komunikat | null, cele: readonly CelNaEkranie[]) {
  const cel = cele.find((c) => c.goal_id === komunikat?.zmiana.goalId);
  return !!komunikat?.error && cel?.today_done !== komunikat.zmiana.done;
}

type Props = {
  komunikat: Komunikat;
  /** Cele po `policz` – stąd zmiana wskaźnika i stan po odświeżeniu. */
  cele: readonly CelNaEkranie[];
  onRetry: (zmiana: ZmianaWpisu) => void;
  /** „Cofnij wykonanie” w potwierdzeniu zaliczenia. */
  onUndo: (zmiana: ZmianaWpisu) => void;
  onClose: () => void;
  bottom?: number;
};

/** Komunikat po zaliczeniu albo cofnięciu (ICK 07b, 07c). Ten sam na Starcie i w szczegółach celu. */
export function EntryToast({ komunikat, cele, onRetry, onUndo, onClose, bottom }: Props) {
  const { zmiana, error } = komunikat;
  const blad = niezapisany(komunikat, cele);
  const tresc = blad
    ? {
        error: true,
        title: isNetworkError(error) ? S.ERROR_NOT_SAVED_NETWORK : S.ERROR_NOT_SAVED,
        body: S.NOT_SAVED_BODY(zmiana.name),
        action: { title: S.ACTION_RETRY, onPress: () => onRetry(zmiana) },
      }
    : !zmiana.done
      ? { title: S.UNDONE(zmiana.name) }
      : {
          title: S.SAVED(
            zmiana.name,
            zmianaPkt(cele.find((c) => c.goal_id === zmiana.goalId)?.zmianaDzis ?? 0),
          ),
          action: { title: S.ACTION_UNDO_TODAY, onPress: () => onUndo(zmiana) },
        };
  // nowy klucz = nowy komunikat, więc licznik znikania startuje od zera
  return (
    <Toast
      key={`${zmiana.goalId}-${zmiana.done}-${blad}`}
      {...tresc}
      onClose={onClose}
      bottom={bottom}
    />
  );
}
