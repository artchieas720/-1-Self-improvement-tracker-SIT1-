import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';
import { Button } from '@/ui/components/Button';
import { KartyPowitania } from '@/ui/components/KartyPowitania';

const BIALY = '#FFFFFF';

export default function WelcomeScreen() {
  const { text, space, size } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#1B1033',
        backgroundImage:
          'radial-gradient(ellipse 320px 220px at 50% 100%, rgba(132,89,207,0.55), rgba(132,89,207,0)), linear-gradient(180deg, #0B0B0F 0%, #1B1033 55%, #3D2378 100%)',
      }}
    >
      <SafeAreaView style={{ flex: 1, paddingHorizontal: size.screenMargin }}>
        <Text accessibilityRole="header" style={[text.h1, { color: BIALY }]}>
          {S.BRAND}
        </Text>
        <View style={{ marginTop: space.s }}>
          <KartyPowitania />
        </View>
        {/* tytuł tuż pod kartami, jak w Figmie; przyciski odpycha elastyczna przestrzeń */}
        <View style={{ marginTop: 18, gap: space.s }}>
          <Text style={[text.h1, { color: BIALY, fontSize: 34, lineHeight: 40 }]}>
            {S.WELCOME_TITLE.replace(' o ', '\no ')}
          </Text>
          <Text style={[text.body, { color: BIALY, opacity: 0.8 }]}>{S.WELCOME_BODY}</Text>
        </View>
        <View style={{ flex: 1 }} />
        <View style={{ gap: space.s, paddingBottom: space.m }}>
          <Button
            variant="surface"
            title={S.ACTION_OPEN_REGISTER}
            onPress={() => router.push('/register')}
          />
          {/* szkło jest jasne (biel 88%), więc biały napis wymaga własnej pigułki */}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/login')}
            style={{
              height: size.button,
              borderRadius: size.radiusPill,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.4)',
              backgroundColor: 'rgba(255,255,255,0.12)',
            }}
          >
            <Text style={[text.label, { color: BIALY }]}>{S.ACTION_LOGIN}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}
