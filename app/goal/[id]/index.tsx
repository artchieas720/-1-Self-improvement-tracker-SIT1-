import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ostatnieWpisy, policz } from '@/domain/postep';
import { delta } from '@/domain/wskaznik';
import { usePostep, useStarszeWpisy, useZmianaWpisu, type ZmianaWpisu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { DeleteGoalSheet } from '@/ui/components/DeleteGoal';
import { EntryToast, type Komunikat } from '@/ui/components/EntryToast';
import { LoadState } from '@/ui/components/LoadState';
import { ReminderStatus } from '@/ui/components/ReminderStatus';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { UndoSheet } from '@/ui/components/UndoSheet';
import { data, liczba, pkt, przypomnienie, zmianaPkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

/** Szczegóły celu (ICK 09, 09a; F08, F10, F12). */
export default function GoalDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { color, text, space, size } = useTheme();
  const { dzis, postep, isError, nieaktualneOd, refetch } = usePostep();
  const wpisy = useStarszeWpisy(id, dzis, !!postep);
  const [komunikat, setKomunikat] = useState<Komunikat | null>(null);
  const [cofany, setCofany] = useState<ZmianaWpisu | null>(null);
  const [usuwanie, setUsuwanie] = useState(false);
  const [usuniety, setUsuniety] = useState(false);
  const { zmien, wToku } = useZmianaWpisu({
    success: (zmiana) => setKomunikat({ zmiana }),
    error: (zmiana, error) => setKomunikat({ zmiana, error }),
  });

  const wroc = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const karta = { backgroundColor: color.surface, borderRadius: space.l, padding: space.m };

  if (usuniety) return null; // ekran właśnie się zamyka po usunięciu celu
  if (!postep) return <LoadState isError={isError} onRetry={() => refetch()} />;

  const wynik = policz(postep, dzis);
  const cel = wynik.cele.find((c) => c.goal_id === id);
  if (!cel) {
    // np. cel usunięty na drugim urządzeniu; bez <Redirect>, który ginie przy podmianie ekranów
    return (
      <SafeAreaView
        style={{ flex: 1, justifyContent: 'center', paddingHorizontal: size.screenMargin }}
      >
        <View style={[karta, { gap: space.m }]}>
          <Text style={[text.h2, { color: color.text, textAlign: 'center' }]}>
            {S.GOAL_NOT_FOUND}
          </Text>
          <Button title={S.ACTION_BACK} onPress={wroc} />
        </View>
      </SafeAreaView>
    );
  }

  const wpis = { goalId: cel.goal_id, name: cel.name, dzis };
  const wyslij = (zmiana: ZmianaWpisu) => {
    setKomunikat(null);
    if (zmiana.dzis === dzis) zmien(zmiana); // po północy nie dopisujemy niczego do wczoraj
  };
  const zapis = wToku.includes(cel.goal_id);
  const [calkowita, ulamek] = liczba(cel.wskaznik).split(',');
  const godz = przypomnienie(cel.reminder_time);
  const lista = ostatnieWpisy(cel.today_done, wpisy.data ?? [], dzis);
  const status = zapis
    ? S.STATUS_SAVING
    : cel.today_done
      ? `${S.STATUS_DONE_TODAY} · ${zmianaPkt(cel.zmianaDzis)}`
      : S.STATUS_TODO_TODAY;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: size.screenMargin,
          paddingBottom: 2 * space.xxl,
          gap: space.l,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={S.ACTION_BACK}
            onPress={wroc}
            style={{
              width: size.minTouch,
              height: size.minTouch,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={[text.h2, { color: color.text }]}>‹</Text>
          </Pressable>
          <Text style={[text.label, { color: color.text, flex: 1, textAlign: 'center' }]}>
            {S.GOAL_DETAILS}
          </Text>
          <View style={{ width: size.minTouch }} />
        </View>

        <View style={{ gap: space.xs }}>
          <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
            {cel.name}
          </Text>
          {cel.description ? (
            <Text style={[text.body, { color: color.textSecondary }]}>{cel.description}</Text>
          ) : null}
        </View>

        <View style={{ alignItems: 'center', gap: space.s }}>
          <Text style={[text.body, { color: color.textSecondary }]}>{S.METRIC_GOAL}</Text>
          <Text
            accessibilityLabel={`${S.METRIC_GOAL} ${pkt(cel.wskaznik)}`}
            style={[text.display, { color: color.text }]}
          >
            {calkowita}
            <Text style={text.h2}>{`,${ulamek} pkt`}</Text>
          </Text>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: space.s,
              justifyContent: 'center',
            }}
          >
            <Chip
              tlo={color.surface}
              kolor={color.text}
              tekst={S.SINCE_START(zmianaPkt(delta(100, cel.wskaznik)))}
            />
            <Chip
              tlo={cel.today_done ? color.successChipBg : color.surface}
              kolor={cel.today_done ? color.success : color.textSecondary}
              tekst={status}
            />
          </View>
        </View>

        {nieaktualneOd && <StaleBanner od={nieaktualneOd} onRetry={() => refetch()} />}

        <View style={[karta, { gap: space.s }]}>
          {cel.today_done ? (
            <Button
              variant="text"
              title={S.ACTION_UNDO_TODAY}
              disabled={zapis}
              onPress={() => setCofany({ ...wpis, done: false })}
            />
          ) : (
            <Button
              title={S.ACTION_COMPLETE_TODAY}
              loading={zapis}
              loadingTitle={S.STATUS_SAVING}
              onPress={() => wyslij({ ...wpis, done: true })}
            />
          )}
          {[
            [S.COUNT_DONE, String(cel.done_count)],
            [S.COUNT_MISSED, String(cel.missed_count)],
            [S.FIELD_REMINDER, godz ?? S.REMINDER_NONE],
            [S.FIELD_SINCE, data(cel.created_on)],
          ].map(([nazwa, wartosc]) => (
            <View
              key={nazwa}
              accessible
              style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.s }}
            >
              <Text style={[text.body, { color: color.textSecondary }]}>{nazwa}</Text>
              <Text style={[text.label, { color: color.text }]}>{wartosc}</Text>
            </View>
          ))}
          {godz && <ReminderStatus goalId={cel.goal_id} />}
        </View>

        <View style={[karta, { gap: space.xs }]}>
          <Text accessibilityRole="header" style={[text.h2, { color: color.text }]}>
            {S.RECENT_ENTRIES}
          </Text>
          {!wpisy.data ? (
            wpisy.isError ? (
              <>
                <Text style={[text.body, { color: color.error }]}>
                  {`⚠ ${S.ERROR_LOAD_ENTRIES}`}
                </Text>
                <Button variant="text" title={S.ACTION_RETRY} onPress={() => wpisy.refetch()} />
              </>
            ) : (
              <ActivityIndicator color={color.text} />
            )
          ) : lista.length === 0 ? (
            <Text style={[text.body, { color: color.textSecondary }]}>{S.ENTRIES_EMPTY}</Text>
          ) : (
            lista.map((w) => {
              const typ = w.type === 'done' ? S.ENTRY_DONE : S.ENTRY_MISSED;
              const kiedy = w.day === dzis ? S.TODAY : data(w.day);
              return (
                <Pressable
                  key={w.day}
                  accessibilityRole="button"
                  accessibilityLabel={`${kiedy}: ${typ}`}
                  disabled={zapis && w.day === dzis}
                  // dzisiejsze wykonanie można cofnąć, starszy wpis pokazuje 09a
                  onPress={() => setCofany({ ...wpis, dzis: w.day, done: false })}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    minHeight: size.minTouch,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <Text style={[text.body, { color: color.text }]}>{kiedy}</Text>
                  <Text
                    style={[
                      text.label,
                      { color: w.type === 'done' ? color.success : color.textSecondary },
                    ]}
                  >
                    {`${w.type === 'done' ? '✓' : '✕'} ${typ}`}
                  </Text>
                </Pressable>
              );
            })
          )}
        </View>

        <View style={[karta, { gap: space.xs }]}>
          <Button
            variant="text"
            color={color.text}
            title={S.EDIT_GOAL_TITLE}
            onPress={() =>
              router.push({ pathname: '/goal/[id]/edit', params: { id: cel.goal_id } })
            }
          />
          <Button
            variant="text"
            color={color.error}
            title={S.ACTION_DELETE_GOAL}
            disabled={zapis}
            onPress={() => setUsuwanie(true)}
          />
        </View>
      </ScrollView>

      {komunikat && (
        <EntryToast
          komunikat={komunikat}
          cele={wynik.cele}
          onRetry={wyslij}
          onUndo={(z) => {
            setKomunikat(null);
            setCofany({ ...z, done: false });
          }}
          onClose={() => setKomunikat(null)}
        />
      )}

      {cofany && (
        <UndoSheet
          zmiana={cofany}
          postep={postep}
          dzis={dzis}
          onConfirm={wyslij}
          onClose={() => setCofany(null)}
        />
      )}

      {usuwanie && (
        <DeleteGoalSheet
          cel={{ goalId: cel.goal_id, name: cel.name }}
          dzis={dzis}
          onCancel={() => setUsuwanie(false)}
          onDeleted={() => {
            setUsuniety(true);
            wroc();
          }}
        />
      )}
    </SafeAreaView>
  );
}
