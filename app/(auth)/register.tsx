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
const [FIOLET, , ZIELEN] = plamyDlaKolorow(44);
// Plamy z Figmy 03: zielona z lewej, fioletowa z prawej; formularz stoi na białych kartach.
const PLAMY = [
  plama(ZIELEN, '300px 240px', '15% 40px'),
  plama(FIOLET, '240px 220px', '95% 90px'),
].join(', ');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export default function RegisterScreen() {
  const { color, text, space, size } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [pokaz, setPokaz] = useState(false);
  const [pokazPowt, setPokazPowt] = useState(false);
  const [gdpr, setGdpr] = useState(false);
  const [showClause, setShowClause] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const errors = {
    email: !EMAIL_RE.test(email.trim()) && S.ERROR_EMAIL_INVALID,
    password: password.length < 8 && S.ERROR_PASSWORD_SHORT,
    repeat: repeat !== password && S.ERROR_PASSWORD_MISMATCH,
    gdpr: !gdpr && S.ERROR_GDPR_REQUIRED,
  };
  const show = (key: keyof typeof errors) => attempted && errors[key];

  const submit = async () => {
    setAttempted(true);
    if (Object.values(errors).some(Boolean)) return;
    setLoading(true);
    setError(null);
    const { error: e } = await supabase.auth.signUp({ email: email.trim(), password });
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
                {S.REGISTER_TITLE}
              </Text>
              <Text style={[text.body, { color: color.textOnBg }]}>{S.REGISTER_SUBTITLE}</Text>
            </View>
            <View style={{ gap: space.m }}>
              <TextField
                label={S.FIELD_EMAIL}
                value={email}
                onChangeText={setEmail}
                error={show('email')}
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
                error={show('password')}
                secureTextEntry={!pokaz}
                autoComplete="new-password"
                prawo={<Oko widoczne={pokaz} onPress={() => setPokaz(!pokaz)} />}
              />
              <TextField
                label={S.FIELD_PASSWORD_REPEAT}
                value={repeat}
                onChangeText={setRepeat}
                error={show('repeat')}
                secureTextEntry={!pokazPowt}
                autoComplete="new-password"
                prawo={<Oko widoczne={pokazPowt} onPress={() => setPokazPowt(!pokazPowt)} />}
              />
              <View style={{ gap: space.xs }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityLabel={S.GDPR_ACCEPT}
                    accessibilityState={{ checked: gdpr }}
                    onPress={() => setGdpr(!gdpr)}
                    style={{
                      width: size.minTouch,
                      height: size.minTouch,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 8,
                        borderWidth: gdpr ? 0 : 2,
                        borderColor: color.text,
                        backgroundColor: gdpr ? color.text : color.surface,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {gdpr ? (
                        <Image
                          source={IKONY.check}
                          tintColor={color.surface}
                          style={{ width: 14, height: 14 }}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                  {/* napis przełącza zgodę, a link w środku otwiera klauzulę */}
                  <Text
                    onPress={() => setGdpr(!gdpr)}
                    style={[text.caption, { color: color.text, flex: 1 }]}
                  >
                    {S.GDPR_PREFIX}
                    <Text
                      accessibilityRole="link"
                      onPress={() => setShowClause(!showClause)}
                      style={{ color: color.link }}
                    >
                      {S.GDPR_LINK}
                    </Text>
                  </Text>
                </View>
                {show('gdpr') ? (
                  <Text accessibilityRole="alert" style={[text.caption, { color: color.error }]}>
                    {`⚠ ${errors.gdpr}`}
                  </Text>
                ) : null}
                {showClause ? (
                  <View
                    style={{
                      backgroundColor: color.surface,
                      padding: space.m,
                      borderRadius: space.m,
                    }}
                  >
                    <Text style={[text.caption, { color: color.text }]}>{S.GDPR_CLAUSE}</Text>
                  </View>
                ) : null}
              </View>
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
                  {`${S.REGISTER_HAVE_ACCOUNT} `}
                </Text>
                <Pressable
                  accessibilityRole="link"
                  onPress={() => router.replace('/login')}
                  style={{ minHeight: size.minTouch, justifyContent: 'center' }}
                >
                  <Text style={[text.caption, { color: color.link }]}>{S.ACTION_LOGIN}</Text>
                </Pressable>
              </View>
              {error && isNetworkError(error) ? (
                <Button variant="text" title={S.ACTION_RETRY} disabled={loading} onPress={submit} />
              ) : null}
              <Button
                title={S.ACTION_REGISTER}
                loadingTitle={S.ACTION_REGISTER_LOADING}
                loading={loading}
                onPress={submit}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
