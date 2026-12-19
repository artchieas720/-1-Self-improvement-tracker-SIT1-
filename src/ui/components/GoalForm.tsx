import { router, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type PolaCelu, walidujCel } from '@/domain/cel';
import { isNetworkError } from '@/logic/authErrors';
import { usePrzypomnienia } from '@/logic/PrzypomnieniaContext';
import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';
import { Button } from '@/ui/components/Button';
import { IconButton } from '@/ui/components/IconButton';
import { Przelacznik } from '@/ui/components/Przelacznik';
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
  const [przyp, setPrzyp] = useState(!!initial.reminder.trim());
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

  const wierszKarty = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    minHeight: 52,
  } as const;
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
        {/* uchwyt arkusza z Figmy */}
        <View
          style={{
            alignSelf: 'center',
            width: 36,
            height: 5,
            borderRadius: 3,
            backgroundColor: color.border,
            marginTop: space.s,
          }}
        />
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: size.screenMargin, gap: space.m }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <IconButton ikona={IKONY.zamknij} opis={S.ACTION_CLOSE} onPress={() => router.back()} />
            <Text
              accessibilityRole="header"
              style={[text.label, { color: color.text, flex: 1, textAlign: 'center' }]}
            >
              {title}
            </Text>
            <View style={{ width: size.minTouch }} />
          </View>
          <View style={{ gap: space.xs }}>
            <Text style={[text.caption, { color: color.textOnBg }]}>{S.FIELD_GOAL_NAME}</Text>
            <TextInput
              accessibilityLabel={S.FIELD_GOAL_NAME}
              value={pola.name}
              onChangeText={set('name')}
              style={{
                fontSize: 28,
                fontWeight: '700',
                color: color.text,
                paddingVertical: space.s,
                borderBottomWidth: 2,
                borderBottomColor: color.text,
              }}
            />
            {bledy.name ? (
              // na tle z plamami error nie ma kontrastu, więc komunikat stoi na białej pigułce
              <View
                accessibilityRole="alert"
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: color.surface,
                  borderRadius: space.m - space.xs,
                  paddingVertical: space.s,
                  paddingHorizontal: space.m - space.xs,
                }}
              >
                <Text
                  style={[text.caption, { color: color.error }]}
                >{`⚠ ${S.ERROR_GOAL_NAME}`}</Text>
              </View>
            ) : null}
          </View>
          <TextField
            label={S.FIELD_GOAL_DESCRIPTION}
            value={pola.description}
            onChangeText={set('description')}
            multiline
            // rośnie z tekstem; wysokość 'auto' zdejmuje stałe 26 z TextField
            style={{ height: 'auto', minHeight: 26, textAlignVertical: 'top' }}
            error={bledy.description && S.ERROR_GOAL_DESCRIPTION}
          />
          <View style={[card, { paddingVertical: 0, gap: 0 }]}>
            <View style={wierszKarty}>
              <Image
                source={IKONY.dzwonek}
                tintColor={color.text}
                style={{ width: 24, height: 24 }}
              />
              <Text style={[text.body, { color: color.text, flex: 1 }]}>{S.FIELD_REMINDER}</Text>
              <Przelacznik
                opis={S.FIELD_REMINDER}
                value={przyp}
                onValueChange={(v) => {
                  setPrzyp(v);
                  if (!v) set('reminder')('');
                }}
              />
            </View>
            {przyp ? (
              <>
                <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.border }} />
                <View style={wierszKarty}>
                  <Image
                    source={IKONY.godzina}
                    tintColor={color.text}
                    style={{ width: 24, height: 24 }}
                  />
                  <Text style={[text.body, { color: color.text, flex: 1 }]}>{S.FIELD_TIME}</Text>
                  <TextInput
                    accessibilityLabel={S.FIELD_GOAL_REMINDER}
                    value={pola.reminder}
                    onChangeText={set('reminder')}
                    placeholder={S.REMINDER_PLACEHOLDER}
                    placeholderTextColor={color.textSecondary}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    style={{
                      minHeight: size.minTouch,
                      minWidth: 80,
                      textAlign: 'right',
                      fontSize: text.body.fontSize,
                      fontWeight: '700',
                      color: color.text,
                    }}
                  />
                  <Text accessible={false} style={[text.body, { color: color.textSecondary }]}>
                    ›
                  </Text>
                </View>
                {bledy.reminder ? (
                  <Text
                    accessibilityRole="alert"
                    style={[text.caption, { color: color.error, paddingBottom: space.s }]}
                  >
                    {`⚠ ${S.ERROR_GOAL_REMINDER}`}
                  </Text>
                ) : null}
                {/* 10c: zgoda odrzucona na stałe – zapis i tak przechodzi */}
                {pola.reminder.trim() && zgoda === 'brak' ? (
                  <View style={{ paddingBottom: space.m }}>
                    <ReminderStatus />
                  </View>
                ) : null}
              </>
            ) : null}
          </View>
          {hint ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
              <Text style={[text.h2, { color: color.text }]}>100</Text>
              <Text style={[text.caption, { color: color.textOnBg, flex: 1 }]}>{hint}</Text>
            </View>
          ) : null}
          {error ? (
            <View accessibilityRole="alert" style={card}>
              <Text style={[text.body, { color: color.error }]}>
                {`⚠ ${isNetworkError(error) ? S.ERROR_NOT_SAVED_NETWORK : S.ERROR_NOT_SAVED}`}
              </Text>
            </View>
          ) : null}
        </ScrollView>
        <View style={{ padding: size.screenMargin }}>
          <Button
            title={error ? S.ACTION_RETRY : saveTitle}
            loadingTitle={S.ACTION_SAVE_LOADING}
            loading={loading}
            onPress={save}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
