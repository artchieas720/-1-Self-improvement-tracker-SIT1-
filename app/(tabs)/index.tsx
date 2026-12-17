import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { policz } from '@/domain/postep';
import { usePostep, useZmianaWpisu, type ZmianaWpisu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { EntryToast, type Komunikat, niezapisany } from '@/ui/components/EntryToast';
import { GoalRow } from '@/ui/components/GoalRow';
import { LoadState } from '@/ui/components/LoadState';
import { ReminderErrorBanner } from '@/ui/components/ReminderStatus';
import { Sheet } from '@/ui/components/Sheet';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { UndoSheet } from '@/ui/components/UndoSheet';
import { liczba, pkt, zmianaPkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

export default function StartScreen() {
  const { color, text, space, size } = useTheme();
  const { dzis, postep, isError, nieaktualneOd, refetch } = usePostep();
  const [komunikat, setKomunikat] = useState<Komunikat | null>(null);
  const [cofany, setCofany] = useState<ZmianaWpisu | null>(null);
  const { zmien, wToku } = useZmianaWpisu({
    success: (zmiana) => setKomunikat({ zmiana }),
    error: (zmiana, error) => setKomunikat({ zmiana, error }),
  });

  const karta = { backgroundColor: color.surface, borderRadius: space.l, padding: space.m };

  if (!postep) return <LoadState isError={isError} onRetry={() => refetch()} />;

  const wynik = policz(postep, dzis);
  const [calkowita, ulamek] = liczba(wynik.ogolny).split(',');
  const komplet =
    !!komunikat?.zmiana.done &&
    !niezapisany(komunikat, wynik.cele) &&
    wToku.length === 0 &&
    wynik.zaliczone === wynik.cele.length;

  const wyslij = (zmiana: ZmianaWpisu) => {
    setKomunikat(null);
    if (zmiana.dzis === dzis) zmien(zmiana); // po północy nie dopisujemy niczego do wczoraj (F09 kryt. 4)
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: size.screenMargin,
          paddingBottom: 2 * space.xxl, // miejsce na komunikat pod ostatnim wierszem
          gap: space.l,
        }}
      >
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={S.HELP_OPEN}
            onPress={() => router.push('/help')}
            style={{
              width: size.minTouch,
              height: size.minTouch,
              borderRadius: size.minTouch / 2,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: color.surface,
            }}
          >
            <Text style={[text.h2, { color: color.text }]}>?</Text>
          </Pressable>
          <Button
            variant="text"
            color={color.text}
            title={`+ ${S.ACTION_ADD_GOAL}`}
            onPress={() => router.push('/goal/new')}
          />
        </View>

        <View style={{ alignItems: 'center', gap: space.s }}>
          <Text style={[text.body, { color: color.textSecondary }]}>{S.METRIC_OVERALL}</Text>
          <Text
            accessibilityLabel={`${S.METRIC_OVERALL} ${pkt(wynik.ogolny)}`}
            style={[text.display, { color: color.text }]}
          >
            {calkowita}
            <Text style={text.h2}>{`,${ulamek} pkt`}</Text>
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
            <Chip
              tlo={wynik.zaliczone ? color.successChipBg : color.surface}
              kolor={wynik.zaliczone ? color.success : color.textSecondary}
              tekst={S.TODAY_CHANGE(zmianaPkt(wynik.zmianaDzis))}
            />
            <Chip
              tlo={color.surface}
              kolor={color.text}
              tekst={`${S.METRIC_SATURATION} ${wynik.kolory}%`}
            />
          </View>
        </View>

        {nieaktualneOd && <StaleBanner od={nieaktualneOd} onRetry={() => refetch()} />}
        <ReminderErrorBanner />

        {wynik.cele.length === 0 ? (
          <View style={[karta, { gap: space.m, padding: space.l }]}>
            <Text style={[text.h2, { color: color.text, textAlign: 'center' }]}>
              {S.EMPTY_TITLE}
            </Text>
            <Text style={[text.body, { color: color.textSecondary, textAlign: 'center' }]}>
              {S.EMPTY_BODY}
            </Text>
            <Button title={S.ACTION_ADD_FIRST_GOAL} onPress={() => router.push('/goal/new')} />
          </View>
        ) : (
          <View style={[karta, { gap: space.s }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text accessibilityRole="header" style={[text.h2, { color: color.text }]}>
                {S.TODAY}
              </Text>
              <Text style={[text.body, { color: color.textSecondary }]}>
                {S.TODAY_COUNT(wynik.zaliczone, wynik.cele.length)}
              </Text>
            </View>
            {wynik.cele.map((c) => {
              const wpis = { goalId: c.goal_id, name: c.name, dzis };
              return (
                <GoalRow
                  key={c.goal_id}
                  name={c.name}
                  reminder={c.reminder_time}
                  wskaznik={c.wskaznik}
                  zmianaDzis={c.zmianaDzis}
                  done={c.today_done}
                  saving={wToku.includes(c.goal_id)}
                  onOpen={() => router.push({ pathname: '/goal/[id]', params: { id: c.goal_id } })}
                  onComplete={() => wyslij({ ...wpis, done: true })}
                  onUndo={() => setCofany({ ...wpis, done: false })}
                />
              );
            })}
          </View>
        )}
      </ScrollView>

      {komunikat && !komplet && (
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

      {komplet && (
        <Sheet title={S.DAY_DONE_TITLE} onClose={() => setKomunikat(null)}>
          <Text style={[text.body, { color: color.text, textAlign: 'center' }]}>
            {`${S.TODAY_COUNT(wynik.zaliczone, wynik.cele.length)} · ${pkt(wynik.ogolny)} · ${S.TODAY_CHANGE(zmianaPkt(wynik.zmianaDzis))} · ${S.METRIC_SATURATION} ${wynik.kolory}%`}
          </Text>
          <Text style={[text.caption, { color: color.textSecondary, textAlign: 'center' }]}>
            {S.DAY_DONE_BODY}
          </Text>
          <Button title={S.ACTION_CLOSE} onPress={() => setKomunikat(null)} />
        </Sheet>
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
    </SafeAreaView>
  );
}
