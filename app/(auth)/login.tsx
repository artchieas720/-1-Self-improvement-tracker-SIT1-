import { router } from 'expo-router';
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
import { Button } from '@/ui/components/Button';
import { IconButton } from '@/ui/components/IconButton';
import { TextField } from '@/ui/components/TextField';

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
      <Image source={IKONY.oko} tintColor={color.textSecondary} style={{ width: 20, height: 20 }} />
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

  // Po wylogowaniu powitania nie ma (F02 kryt. 4), więc strzałka tylko, gdy jest dokąd wrócić.
  const moznaWrocic = router.canGoBack();

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: size.screenMargin, gap: space.l }}
        >
          <View style={{ alignItems: 'flex-start' }}>
            {moznaWrocic ? (
              <IconButton ikona={IKONY.wstecz} opis={S.ACTION_BACK} onPress={() => router.back()} />
            ) : (
              <View style={{ height: size.minTouch }} />
            )}
          </View>
          <View style={{ gap: space.s }}>
            <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
              {S.LOGIN_TITLE}
            </Text>
            <Text style={[text.body, { color: color.textSecondary }]}>{S.LOGIN_SUBTITLE}</Text>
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
        </ScrollView>
        <View style={{ padding: size.screenMargin, gap: space.s }}>
          <Button
            variant="text"
            title={S.LINK_TO_REGISTER}
            onPress={() => router.replace('/register')}
          />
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
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
