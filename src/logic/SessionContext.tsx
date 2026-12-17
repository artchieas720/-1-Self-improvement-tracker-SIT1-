import type { Session } from '@supabase/supabase-js';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { queryClient } from '@/data/queryClient';
import { supabase, zapisanaSesja } from '@/data/supabase';
import { pokazLogowanie, sesjaPoZdarzeniu } from '@/logic/sesja';

type SessionState = {
  session: Session | null;
  /** true do czasu odczytu sesji z AsyncStorage przy starcie (F02 kryt. 3). */
  loading: boolean;
  /**
   * true po wylogowaniu w tej sesji aplikacji – wtedy wracamy na ekran logowania, nie powitalny
   * (F02 kryt. 4). Po usunięciu konta zostaje false, więc widać ekran powitalny (F04).
   */
  signedOut: boolean;
};

const SessionContext = createContext<SessionState>({
  session: null,
  loading: true,
  signedOut: false,
});

let poUsunieciuKonta = false;

/**
 * F04: po usunięciu konta czyścimy sesję tylko na telefonie (na serwerze użytkownika już nie ma)
 * i wracamy na ekran powitalny, a nie na logowanie jak po zwykłym wylogowaniu.
 */
export async function zamknijSesjePoUsunieciu() {
  poUsunieciuKonta = true; // zdejmuje go obsługa zdarzenia SIGNED_OUT poniżej
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) poUsunieciuKonta = false;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({
    session: null,
    loading: true,
    signedOut: false,
  });

  useEffect(() => {
    // Zapisana sesja od razu wpuszcza do aplikacji, także bez sieci; token odświeży się w tle.
    void zapisanaSesja().then(
      (session) =>
        session && setState((prev) => (prev.loading ? { ...prev, session, loading: false } : prev)),
    );
    // onAuthStateChange emituje INITIAL_SESSION po próbie odświeżenia tokenu, a potem każdą zmianę.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') queryClient.clear(); // dane konta nie zostają w pamięci
      const poUsunieciu = poUsunieciuKonta;
      if (event === 'SIGNED_OUT') poUsunieciuKonta = false;
      // Odczyty, które padły bez ważnego tokenu, ponawiamy, gdy tylko token wróci.
      if (event === 'TOKEN_REFRESHED')
        void queryClient.refetchQueries({ predicate: (q) => q.state.status === 'error' });
      setState((prev) => {
        const nowa = sesjaPoZdarzeniu(prev.session, event, session);
        return {
          session: nowa,
          loading: false,
          signedOut: pokazLogowanie(prev.signedOut, event, !!nowa, poUsunieciu),
        };
      });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
