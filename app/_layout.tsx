import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import type { ReactNode } from 'react';

import { queryClient } from '@/data/queryClient';
import { policz } from '@/domain/postep';
import { PrzypomnieniaProvider } from '@/logic/PrzypomnieniaContext';
import { SessionProvider, useSession } from '@/logic/SessionContext';
import { usePostep } from '@/logic/usePostep';
import { ThemeProvider, useTheme } from '@/ui/ThemeContext';

/** Motyw bierze poziom Kolorów z postępu konta; bez danych albo bez sesji zostaje S0. */
function MotywKonta({ children }: { children: ReactNode }) {
  const { postep, dzis } = usePostep();
  return (
    <ThemeProvider kolory={postep ? policz(postep, dzis).kolory : 0}>{children}</ThemeProvider>
  );
}

function RootStack() {
  const { session, loading } = useSession();
  const { tlo } = useTheme();
  if (loading) return null; // sesja z AsyncStorage jeszcze nieodczytana – nie migamy ekranem logowania

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: tlo }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="goal/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="goal/[id]/index" />
        <Stack.Screen name="goal/[id]/edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="help" />
        <Stack.Screen name="history" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <MotywKonta>
          <PrzypomnieniaProvider>
            <RootStack />
          </PrzypomnieniaProvider>
        </MotywKonta>
      </SessionProvider>
    </QueryClientProvider>
  );
}
