import { Stack } from 'expo-router';

import { useSession } from '@/logic/SessionContext';
import { TLO } from '@/ui/tlo';

// Bez kotwicy router wybiera pierwszy ekran alfabetycznie (login); start ma być od 01 Powitanie.
export const unstable_settings = { anchor: 'welcome' };

export default function AuthLayout() {
  const { signedOut } = useSession();
  // plamy rysują same ekrany login i register; tu tylko bazowe tło
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: TLO } }}>
      {/* F02 kryt. 4: po wylogowaniu wracamy na logowanie. <Redirect> z welcome ginął przy podmianie ekranów. */}
      <Stack.Protected guard={!signedOut}>
        <Stack.Screen name="welcome" />
      </Stack.Protected>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
