import { router, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type PolaCelu, walidujCel } from '@/domain/cel';
import { isNetworkError } from '@/logic/authErrors';
import { usePrzypomnienia } from '@/logic/PrzypomnieniaContext';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';
import { Button } from '@/ui/components/Button';
import { ReminderStatus } from '@/ui/components/ReminderStatus';
import { TextField } from '@/ui/components/TextField';

type Props = {
  title: string;
  saveTitle: string;
  discardTitle: string;
  initial: PolaCelu;
  hint?: string;
  onSave: (pola: PolaCelu) => Promise<void>;
};

export function GoalForm({ title, saveTitle, discardTitle, initial, hint, onSave }: Props) {
  const { color, text, space, size } = useTheme();
  const [pola, setPola] = useState(initial);
  const [attempted, setAttempted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const [discarded, setDiscarded] = useState(false);
  const busy = useRef(false); // drugie dotknięcie w tej samej klatce nie zdąży zobaczyć loading
  const { zgoda, poprosOZgode } = usePrzypomnienia();

  const dirty = (Object.keys(initial) as (keyof PolaCelu)[]).some((k) => pola[k] !== initial[k]);
  usePreventRemove(dirty && !saved && !discarded, ({ repeat }) =>
    Alert.alert(discardTitle, S.DISCARD_BODY, [
      { text: S.ACTION_BACK_TO_EDIT, style: 'cancel' },
      {
        text: S.ACTION_DISCARD,
        style: 'destructive',
        onPress: () => {
          setDiscarded(true);
          repeat();
        },
      },
    ]),
  );

  // Zamknięcie dopiero po renderze z wyłączoną blokadą (saved = true).
  useEffect(() => {
    if (saved) router.back();
  }, [saved]);

  const bledy = attempted ? walidujCel(pola) : {};
  const set = (k: keyof PolaCelu) => (v: string) => setPola((p) => ({ ...p, [k]: v }));

  const save = async () => {
    setAttempted(true);
    if (busy.current || Object.keys(walidujCel(pola)).length > 0) return;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      await onSave(pola);
      // F18: o zgodę pytamy przy pierwszym zapisie celu z godziną. Odmowa nie cofa zapisu.
      if (pola.reminder.trim() && zgoda === 'mozna_zapytac') await poprosOZgode();
      setSaved(true);
    } catch (e) {
      setError(e);
      setLoading(false);
    } finally {
      busy.current = false;
    }
  };

  const card = {
    backgroundColor: color.surface,
    borderRadius: space.l,
    padding: space.m,
    gap: space.m,
  } as const;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: size.screenMargin, gap: space.m }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={S.ACTION_CLOSE}
              onPress={() => router.back()}
              style={{
                width: size.minTouch,
                height: size.minTouch,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={[text.h2, { color: color.text }]}>×</Text>
            </Pressable>
            <Text
              accessibilityRole="header"
              style={[text.label, { color: color.text, flex: 1, textAlign: 'center' }]}
            >
              {title}
            </Text>
            <View style={{ width: size.minTouch }} />
          </View>
          <View style={card}>
            <TextField
              label={S.FIELD_GOAL_NAME}
              value={pola.name}
              onChangeText={set('name')}
              error={bledy.name && S.ERROR_GOAL_NAME}
            />
            <TextField
              label={S.FIELD_GOAL_DESCRIPTION}
              value={pola.description}
              onChangeText={set('description')}
              multiline
              style={{ height: 96, textAlignVertical: 'top', paddingTop: space.s }}
              error={bledy.description && S.ERROR_GOAL_DESCRIPTION}
            />
            <TextField
              label={S.FIELD_GOAL_REMINDER}
              value={pola.reminder}
              onChangeText={set('reminder')}
              placeholder={S.REMINDER_PLACEHOLDER}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              error={bledy.reminder && S.ERROR_GOAL_REMINDER}
            />
            {/* 10c: zgoda odrzucona na stałe – zapis i tak przechodzi */}
            {pola.reminder.trim() && zgoda === 'brak' ? <ReminderStatus /> : null}
          </View>
          {hint ? <Text style={[text.caption, { color: color.textSecondary }]}>{hint}</Text> : null}
          {error ? (
            <View accessibilityRole="alert" style={card}>
              <Text style={[text.body, { color: color.error }]}>
                {`⚠ ${isNetworkError(error) ? S.ERROR_NOT_SAVED_NETWORK : S.ERROR_NOT_SAVED}`}
              </Text>
            </View>
          ) : null}
          <Button
            title={error ? S.ACTION_RETRY : saveTitle}
            loadingTitle={S.ACTION_SAVE_LOADING}
            loading={loading}
            onPress={save}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
