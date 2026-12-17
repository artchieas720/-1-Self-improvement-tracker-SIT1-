import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  cofnijWykonanie,
  pobierzLicznikiOkresu,
  pobierzPostep,
  pobierzStarszeWpisy,
  pobierzWpisyCelu,
  pobierzWpisyOkresu,
  usunCel,
  zapiszWykonanie,
} from '@/data/goals';
import { type Doba, dobaLokalna } from '@/domain/doba';
import { bezCelu, type Postep, ustawZaliczenie } from '@/domain/postep';
import { useSession } from '@/logic/SessionContext';

/** Bieżąca doba lokalna; zmienia się o północy i po powrocie aplikacji na pierwszy plan. */
function useDzis(): Doba {
  const [dzis, setDzis] = useState(() => dobaLokalna());
  useEffect(() => {
    const sprawdz = () => setDzis(dobaLokalna());
    const teraz = new Date();
    const polnoc = new Date(teraz.getFullYear(), teraz.getMonth(), teraz.getDate() + 1);
    const timer = setTimeout(sprawdz, polnoc.getTime() - teraz.getTime() + 500);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && sprawdz());
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [dzis]);
  return dzis;
}

export function usePostep() {
  const userId = useSession().session?.user.id;
  const dzis = useDzis();
  const query = useQuery({
    queryKey: ['postep', userId, dzis],
    queryFn: () => pobierzPostep(userId!, dzis),
    enabled: !!userId,
  });
  return {
    dzis,
    postep: query.data,
    isError: query.isError,
    /** I04 kryt. 1: pokazujemy ostatnie pobrane dane, bo odświeżenie się nie udało. */
    nieaktualneOd:
      query.data && (query.isError || query.failureCount > 0)
        ? new Date(query.dataUpdatedAt)
        : null,
    refetch: query.refetch,
  };
}

export type ZmianaWpisu = { goalId: string; name: string; dzis: Doba; done: boolean };

const KLUCZ_WPISU = ['wpis'];

/** Zaliczenie (done) i cofnięcie z aktualizacją optymistyczną (F09 kryt. 3, F10). */
export function useZmianaWpisu(on: {
  success: (z: ZmianaWpisu) => void;
  error: (z: ZmianaWpisu, error: unknown) => void;
}) {
  const qc = useQueryClient();
  const userId = useSession().session?.user.id;

  const ustaw = ({ goalId, dzis }: ZmianaWpisu, done: boolean) => {
    const queryKey = ['postep', userId, dzis];
    qc.setQueryData<Postep>(
      queryKey,
      (p) => p && ustawZaliczenie(p, goalId, dzis, done),
      { updatedAt: qc.getQueryState(queryKey)?.dataUpdatedAt }, // zmiana lokalna to nie świeże dane
    );
  };

  const { mutate } = useMutation({
    mutationKey: KLUCZ_WPISU,
    mutationFn: ({ goalId, dzis, done }: ZmianaWpisu) =>
      done ? zapiszWykonanie(userId!, goalId, dzis) : cofnijWykonanie(goalId, dzis),
    onMutate: async (z) => {
      await qc.cancelQueries({ queryKey: ['postep'] });
      ustaw(z, z.done);
    },
    onSuccess: (_, z) => on.success(z),
    onError: (error, z) => {
      ustaw(z, !z.done); // odwrotność zamiast migawki: nie kasuje zmian innych celów zapisywanych równolegle
      on.error(z, error);
    },
    onSettled: () => {
      // bez await: zapis jest już rozstrzygnięty, wiersz nie czeka na ponawiany odczyt
      if (qc.isMutating({ mutationKey: KLUCZ_WPISU }) === 1)
        void qc.invalidateQueries({ queryKey: ['postep'] });
    },
  });

  /** Cele z zapisem w toku – ich przyciski są zablokowane (F09 kryt. 2). */
  const wToku = useMutationState({
    filters: { mutationKey: KLUCZ_WPISU, status: 'pending' },
    select: (m) => (m.state.variables as ZmianaWpisu).goalId,
  });

  return { zmien: mutate, wToku };
}

const OSTATNIE_WPISY = 7;

/**
 * Starsze wpisy celu do szczegółów (ICK 09). Klucz pod ['postep'], więc odświeża się razem z postępem.
 * Czeka na `usePostep`, bo dopiero ono dopisuje pominięcia za zakończone doby (F11).
 */
export function useStarszeWpisy(goalId: string, dzis: Doba, postepGotowy: boolean) {
  const userId = useSession().session?.user.id;
  return useQuery({
    queryKey: ['postep', userId, dzis, 'wpisy', goalId],
    queryFn: () => pobierzStarszeWpisy(goalId, dzis, OSTATNIE_WPISY),
    enabled: !!userId && postepGotowy,
  });
}

/**
 * Liczniki okresu do Statystyk (F16). Klucz pod ['postep'], więc odświeża się po każdym zapisie;
 * `dzis` w kluczu odświeża je po północy. Czeka na `usePostep`, bo ono dopisuje pominięcia (F11).
 */
export function useLicznikiOkresu(od: Doba, doDnia: Doba, dzis: Doba, postepGotowy: boolean) {
  const userId = useSession().session?.user.id;
  return useQuery({
    queryKey: ['postep', userId, dzis, 'okres', od, doDnia],
    queryFn: () => pobierzLicznikiOkresu(od, doDnia),
    enabled: !!userId && postepGotowy,
  });
}

export type UsuwanyCel = { goalId: string; name: string; dzis: Doba };

/**
 * Usunięcie celu (F08). Cel znika z ekranu od razu po odpowiedzi serwera, a pełne dane
 * (także dni z wykonaniem do Kolorów) przychodzą z odczytu w tle. Błąd niczego nie zmienia.
 */
export function useUsunCel() {
  const qc = useQueryClient();
  const userId = useSession().session?.user.id;
  return useMutation({
    mutationFn: ({ goalId }: UsuwanyCel) => usunCel(goalId),
    onSuccess: (_, { goalId, dzis }) => {
      const queryKey = ['postep', userId, dzis];
      qc.setQueryData<Postep>(queryKey, (p) => p && bezCelu(p, goalId, dzis), {
        updatedAt: qc.getQueryState(queryKey)?.dataUpdatedAt,
      });
      // invalidate przerywa odczyt, który wystartował przed usunięciem, więc cel nie wróci
      void qc.invalidateQueries({ queryKey: ['postep'] });
    },
  });
}

/** Wpisy wszystkich celów w okresie (Historia F17, słupki dni). Klucz pod ['postep'] jak wyżej. */
export function useWpisyOkresu(od: Doba, doDnia: Doba, dzis: Doba, postepGotowy: boolean) {
  const userId = useSession().session?.user.id;
  return useQuery({
    queryKey: ['postep', userId, dzis, 'wpisy-okresu', od, doDnia],
    queryFn: () => pobierzWpisyOkresu(od, doDnia),
    enabled: !!userId && postepGotowy,
  });
}

/** Wszystkie wpisy celu do wykresu (F15). Dzisiejszy stan i tak bierz z `usePostep`. */
export function useWpisyCelu(goalId: string, dzis: Doba, postepGotowy: boolean) {
  const userId = useSession().session?.user.id;
  return useQuery({
    queryKey: ['postep', userId, dzis, 'wpisy-celu', goalId],
    queryFn: () => pobierzWpisyCelu(goalId),
    enabled: !!userId && postepGotowy,
  });
}
