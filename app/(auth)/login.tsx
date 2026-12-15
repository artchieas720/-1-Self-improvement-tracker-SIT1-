import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isNetworkError, komunikatBleduAuth } from '@/logic/authErrors';
import { supabase } from '@/data/supabase';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';
import { Button } from '@/ui/components/Button';
import { TextField } from '@/ui/components/TextField';

export default function LoginScreen() {
  const { color, text, space, size } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const submit = async () => {
    setLoading(true);
    setError(null);
    const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (e) setError(e);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: 1,
          justifyContent: 'center',
          paddingHorizontal: size.screenMargin,
          gap: space.l,
        }}
      >
        <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
          {S.LOGIN_TITLE}
        </Text>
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
            secureTextEntry
            autoComplete="current-password"
          />
        </View>
        {error ? (
          <Text accessibilityRole="alert" style={[text.body, { color: color.error }]}>
            {`⚠ ${komunikatBleduAuth(error)}`}
          </Text>
        ) : null}
        <View style={{ gap: space.s }}>
          <Button
            title={S.ACTION_LOGIN}
            loadingTitle={S.ACTION_LOGIN_LOADING}
            loading={loading}
            disabled={!email || !password}
            onPress={submit}
          />
          {error && isNetworkError(error) ? (
            <Button variant="text" title={S.ACTION_RETRY} disabled={loading} onPress={submit} />
          ) : null}
          <Button
            variant="text"
            title={S.LINK_TO_REGISTER}
            onPress={() => router.replace('/register')}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
