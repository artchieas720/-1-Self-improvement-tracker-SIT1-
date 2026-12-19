import { router, useCanGoBack } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isNetworkError, komunikatBleduAuth } from '@/logic/authErrors';
import { supabase } from '@/data/supabase';
import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';
import { plamyDlaKolorow, TLO } from '@/ui/tlo';
import { Button } from '@/ui/components/Button';
import { IconButton } from '@/ui/components/IconButton';
import { TextField } from '@/ui/components/TextField';

const plama = (barwa: string, rozmiar: string, srodek: string) =>
  `radial-gradient(ellipse ${rozmiar} at ${srodek}, ${barwa} 40%, ${barwa}80 70%, ${barwa}00 100%)`;
const [FIOLET, TURKUS] = plamyDlaKolorow(44);
// Plamy z Figmy 02. Dolne leżą przy samej krawędzi, pod przyciskiem: link nad nim ma na plamie za mały kontrast.
const PLAMY = [
  plama(FIOLET, '280px 250px', '28% 50px'),
  plama(TURKUS, '240px 230px', '92% 80px'),
  plama(TURKUS, '220px 90px', '12% 100%'),
  plama(FIOLET, '220px 90px', '88% 100%'),
].join(', ');

function Oko({ widoczne, onPress }: { widoczne: boolean; onPress: () => void }) {
  const { color, size } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={widoczne ? S.ACTION_HIDE_PASSWORD : S.ACTION_SHOW_PASSWORD}
      onPress={onPress}
      style={{
        width: size.minTouch,
        height: size.minTouch,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: '#EEEEEF',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image source={IKONY.oko} tintColor={color.text} style={{ width: 20, height: 20 }} />
      </View>
    </Pressable>
  );
}

export default function LoginScreen() {
  const { color, text, space, size } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pokaz, setPokaz] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async () => {
    setLoading(true);
    setError(null);
    const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (e) setError(e);
  };

  // Hook, nie router.canGoBack(): ten ostatni nie odświeża się po wejściu z powitania, więc strzałki nie było.
  // Po wylogowaniu powitania nie ma (F02 kryt. 4), więc strzałka tylko, gdy jest dokąd wrócić.
  const moznaWrocic = useCanGoBack();

  return (
    <View style={{ flex: 1, backgroundColor: TLO, backgroundImage: PLAMY }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1, padding: size.screenMargin, gap: space.l }}
          >
            <View style={{ alignItems: 'flex-start' }}>
              {moznaWrocic ? (
                <IconButton
                  ikona={IKONY.wstecz}
                  opis={S.ACTION_BACK}
                  onPress={() => router.back()}
                />
              ) : (
                <View style={{ height: size.minTouch }} />
              )}
            </View>
            <View style={{ gap: space.s }}>
              <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
                {S.LOGIN_TITLE}
              </Text>
              <Text style={[text.body, { color: color.textOnBg }]}>{S.LOGIN_SUBTITLE}</Text>
            </View>
            <View style={{ gap: space.m }}>
              <TextField
                label={S.FIELD_EMAIL}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
              />
              <TextField
                label={S.FIELD_PASSWORD}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!pokaz}
                autoComplete="current-password"
                prawo={<Oko widoczne={pokaz} onPress={() => setPokaz(!pokaz)} />}
              />
            </View>
            {error ? (
              <Text accessibilityRole="alert" style={[text.body, { color: color.error }]}>
                {`⚠ ${komunikatBleduAuth(error)}`}
              </Text>
            ) : null}
            {/* rozpycha treść, więc przyciski są przy dolnej krawędzi, a z klawiaturą przewijają się */}
            <View style={{ flex: 1 }} />
            <View style={{ gap: space.s }}>
              <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Text style={[text.caption, { color: color.textSecondary, alignSelf: 'center' }]}>
                  {`${S.LOGIN_NO_ACCOUNT} `}
                </Text>
                <Pressable
                  accessibilityRole="link"
                  onPress={() => router.replace('/register')}
                  style={{ minHeight: size.minTouch, justifyContent: 'center' }}
                >
                  <Text style={[text.caption, { color: color.link }]}>
                    {S.LOGIN_NO_ACCOUNT_LINK}
                  </Text>
                </Pressable>
              </View>
              {error && isNetworkError(error) ? (
                <Button variant="text" title={S.ACTION_RETRY} disabled={loading} onPress={submit} />
              ) : null}
              <Button
                title={S.ACTION_LOGIN}
                loadingTitle={S.ACTION_LOGIN_LOADING}
                loading={loading}
                disabled={!email || !password}
                onPress={submit}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
