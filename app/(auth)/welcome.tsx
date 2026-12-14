import { Redirect, router } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/logic/SessionContext';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';
import { Button } from '@/ui/components/Button';

export default function WelcomeScreen() {
  const { color, text, space, size } = useTheme();
  // F02 kryt. 4: po wylogowaniu wracamy na logowanie, nie na ekran powitalny.
  if (useSession().signedOut) return <Redirect href="/login" />;
  return (
    <SafeAreaView
      style={{ flex: 1, paddingHorizontal: size.screenMargin, justifyContent: 'center' }}
    >
      <View style={{ gap: space.m }}>
        <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
          {S.WELCOME_TITLE}
        </Text>
        <Text style={[text.body, { color: color.textSecondary }]}>{S.WELCOME_BODY}</Text>
      </View>
      <View style={{ gap: space.m, marginTop: space.l }}>
        <Button title={S.ACTION_OPEN_REGISTER} onPress={() => router.push('/register')} />
        <Button variant="text" title={S.ACTION_LOGIN} onPress={() => router.push('/login')} />
      </View>
    </SafeAreaView>
  );
}
