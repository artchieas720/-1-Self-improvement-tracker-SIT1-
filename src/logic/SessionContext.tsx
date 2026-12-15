import type { Session } from '@supabase/supabase-js';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { queryClient } from '@/data/queryClient';
import { supabase } from '@/data/supabase';

type SessionState = {
  session: Session | null;
  /** true do czasu odczytu sesji z AsyncStorage przy starcie (F02 kryt. 3). */
  loading: boolean;
  /** true po wylogowaniu w tej sesji aplikacji – wtedy wracamy na ekran logowania, nie powitalny (F02 kryt. 4). */
  signedOut: boolean;
};

const SessionContext = createContext<SessionState>({
  session: null,
  loading: true,
  signedOut: false,
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({
    session: null,
    loading: true,
    signedOut: false,
  });

  useEffect(() => {
    // onAuthStateChange emituje INITIAL_SESSION z sesją odczytaną z AsyncStorage, a potem każdą zmianę.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') queryClient.clear(); // dane konta nie zostają w pamięci
      setState((prev) => ({
        session,
        loading: false,
        signedOut: event === 'SIGNED_OUT' || (prev.signedOut && !session),
      }));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
