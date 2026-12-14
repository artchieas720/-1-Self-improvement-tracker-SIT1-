import { Stack } from 'expo-router';

import { useTheme } from '@/ui/ThemeContext';

// Bez kotwicy router wybiera pierwszy ekran alfabetycznie (login); start ma być od 01 Powitanie.
export const unstable_settings = { anchor: 'welcome' };

export default function AuthLayout() {
  const { color } = useTheme();
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.background } }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
