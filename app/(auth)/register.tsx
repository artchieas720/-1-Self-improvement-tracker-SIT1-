import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isNetworkError, komunikatBleduAuth } from '@/logic/authErrors';
import { supabase } from '@/data/supabase';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';
import { Button } from '@/ui/components/Button';
import { TextField } from '@/ui/components/TextField';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const { color, text, space, size } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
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

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: size.screenMargin,
            paddingVertical: space.l,
            gap: space.l,
          }}
        >
          <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
            {S.REGISTER_TITLE}
          </Text>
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
              secureTextEntry
              autoComplete="new-password"
            />
            <TextField
              label={S.FIELD_PASSWORD_REPEAT}
              value={repeat}
              onChangeText={setRepeat}
              error={show('repeat')}
              secureTextEntry
              autoComplete="new-password"
            />
            <View style={{ gap: space.xs }}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: gdpr }}
                onPress={() => setGdpr(!gdpr)}
                style={{
                  minHeight: size.minTouch,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: space.m,
                }}
              >
                <View
                  style={{
                    width: size.minTouch / 2,
                    height: size.minTouch / 2,
                    borderWidth: 2,
                    borderColor: color.text,
                    borderRadius: space.xs,
                    backgroundColor: color.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {gdpr ? <Text style={[text.label, { color: color.text }]}>✓</Text> : null}
                </View>
                <Text style={[text.body, { color: color.text, flex: 1 }]}>{S.GDPR_ACCEPT}</Text>
              </Pressable>
              {show('gdpr') ? (
                <Text accessibilityRole="alert" style={[text.caption, { color: color.error }]}>
                  {`⚠ ${errors.gdpr}`}
                </Text>
              ) : null}
              <Button
                variant="text"
                title={showClause ? S.GDPR_HIDE : S.GDPR_SHOW}
                onPress={() => setShowClause(!showClause)}
              />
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
          <View style={{ gap: space.s }}>
            <Button
              title={S.ACTION_REGISTER}
              loadingTitle={S.ACTION_REGISTER_LOADING}
              loading={loading}
              onPress={submit}
            />
            {error && isNetworkError(error) ? (
              <Button variant="text" title={S.ACTION_RETRY} disabled={loading} onPress={submit} />
            ) : null}
            <Button
              variant="text"
              title={S.LINK_TO_LOGIN}
              onPress={() => router.replace('/login')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
