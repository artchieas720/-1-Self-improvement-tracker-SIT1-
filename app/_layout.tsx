import { Stack } from 'expo-router';

import { SessionProvider, useSession } from '@/logic/SessionContext';
import { ThemeProvider } from '@/ui/ThemeContext';

function RootStack() {
  const { session, loading } = useSession();
  if (loading) return null; // sesja z AsyncStorage jeszcze nieodczytana – nie migamy ekranem logowania

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SessionProvider>
        <RootStack />
      </SessionProvider>
    </ThemeProvider>
  );
}
