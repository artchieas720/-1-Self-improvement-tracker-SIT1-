import { router } from 'expo-router';
import { useState } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { policz } from '@/domain/postep';
import { useSession } from '@/logic/SessionContext';
import { usePostep, useZmianaWpisu, type ZmianaWpisu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { EntryToast, type Komunikat, niezapisany } from '@/ui/components/EntryToast';
import { Glass } from '@/ui/components/Glass';
import { GoalRow } from '@/ui/components/GoalRow';
import { IconButton } from '@/ui/components/IconButton';
import { LoadState } from '@/ui/components/LoadState';
import { ReminderErrorBanner } from '@/ui/components/ReminderStatus';
import { Sheet } from '@/ui/components/Sheet';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { useMiejsceNaPasek } from '@/ui/components/TabBar';
import { UndoSheet } from '@/ui/components/UndoSheet';
import { liczba, pkt, skrot, zmianaPkt } from '@/ui/format';
import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

export default function StartScreen() {
  const { color, text, space, size } = useTheme();
  const miejsceNaPasek = useMiejsceNaPasek();
  const { session } = useSession();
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

  const pierwszy = wynik.cele.find((c) => !c.today_done);

  const [, dzisM, dzisD] = dzis.split('-').map(Number);
  const dzienTygodnia = S.WEEKDAYS_FULL[new Date(`${dzis}T00:00:00Z`).getUTCDay()];

  const wyslij = (zmiana: ZmianaWpisu) => {
    setKomunikat(null);
    if (zmiana.dzis === dzis) zmien(zmiana); // po północy nie dopisujemy niczego do wczoraj (F09 kryt. 4)
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: size.screenMargin,
          paddingTop: space.s,
          paddingBottom: miejsceNaPasek + 2 * space.xxl, // miejsce na komunikat pod ostatnim wierszem
          gap: space.l,
        }}
      >
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={S.TAB_PROFILE}
            onPress={() => router.navigate('/profile')}
            style={{ width: size.minTouch, height: size.minTouch, justifyContent: 'center' }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: color.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={[text.caption, { color: color.onPrimary, fontWeight: '600' }]}>
                {skrot(session?.user.email ?? '')}
              </Text>
            </View>
          </Pressable>
          <View style={{ flexDirection: 'row' }}>
            <IconButton
              ikona={IKONY.pomoc}
              opis={S.HELP_OPEN}
              onPress={() => router.push('/help')}
            />
            <IconButton
              ikona={IKONY.statystyki}
              opis={S.TAB_STATS}
              onPress={() => router.navigate('/stats')}
            />
          </View>
        </View>

        <View style={{ alignItems: 'center', gap: space.s }}>
          <Text style={[text.caption, { color: color.textOnBg }]}>{S.METRIC_OVERALL}</Text>
          <Text
            accessibilityLabel={`${S.METRIC_OVERALL} ${pkt(wynik.ogolny)}`}
            style={[text.display, { color: color.text, letterSpacing: -1.12 }]}
          >
            {calkowita}
            <Text style={[text.h2, { letterSpacing: -0.4 }]}>{`,${ulamek} pkt`}</Text>
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
            <Chip
              tlo={wynik.zaliczone ? color.successChipBg : undefined}
              kolor={wynik.zaliczone ? color.success : color.textOnBg}
              tekst={S.TODAY_CHANGE(zmianaPkt(wynik.zmianaDzis))}
            />
            <Chip
              kolor={color.text}
              pasek={wynik.kolory}
              tekst={`${S.METRIC_SATURATION} ${wynik.kolory}%`}
            />
          </View>
        </View>

        {wynik.cele.length > 0 && (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Akcja
              podpis={S.ACTION_COMPLETE_TODAY}
              opis={`${S.ACTION_COMPLETE_TODAY}: ${pierwszy?.name ?? ''}`}
              ikona={IKONY.check}
              czarne
              disabled={!pierwszy || wToku.includes(pierwszy.goal_id)}
              onPress={() =>
                pierwszy &&
                wyslij({ goalId: pierwszy.goal_id, name: pierwszy.name, dzis, done: true })
              }
            />
            <Akcja
              podpis={S.ACTION_ADD_GOAL}
              ikona={IKONY.plus}
              onPress={() => router.push('/goal/new')}
            />
            <Akcja
              podpis={S.HISTORY_TITLE}
              ikona={IKONY.historia}
              onPress={() => router.push('/history')}
            />
          </View>
        )}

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
          <View style={karta}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text accessibilityRole="header" style={[text.label, { color: color.text }]}>
                {S.TODAY}
              </Text>
              <Text style={[text.caption, { color: color.textSecondary }]}>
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
          bottom={miejsceNaPasek}
        />
      )}

      {komplet && (
        <Sheet title={S.DAY_DONE_TITLE} onClose={() => setKomunikat(null)}>
          <View
            style={{
              alignSelf: 'center',
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: color.primary,
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0px 0px 0px 6px ${color.kolory}`,
            }}
          >
            <Image
              source={IKONY.check}
              tintColor={color.onPrimary}
              style={{ width: 28, height: 28 }}
            />
          </View>
          <Text style={[text.caption, { color: color.textSecondary, textAlign: 'center' }]}>
            {`${S.TODAY_COUNT(wynik.zaliczone, wynik.cele.length)} ${S.DAY_DONE_GOALS} · ${dzienTygodnia}, ${dzisD} ${S.MONTHS_OF[dzisM - 1]}`}
          </Text>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            {(
              [
                [zmianaPkt(wynik.zmianaDzis), S.DAY_DONE_TILE_INDEX],
                [`${wynik.kolory}%`, S.DAY_DONE_TILE_COLORS],
                [pkt(wynik.ogolny), S.DAY_DONE_TILE_TOTAL],
              ] as const
            ).map(([wartosc, podpis]) => (
              <View
                key={podpis}
                style={{
                  flex: 1,
                  backgroundColor: '#F3F3F5',
                  borderRadius: 16,
                  padding: space.s,
                  alignItems: 'center',
                }}
              >
                <Text style={[text.label, { color: color.text }]}>{wartosc}</Text>
                <Text style={[text.caption, { color: color.textSecondary }]}>{podpis}</Text>
              </View>
            ))}
          </View>
          <Text style={[text.caption, { color: color.textSecondary, textAlign: 'center' }]}>
            {S.DAY_DONE_BODY}
          </Text>
          <Button
            title={S.ACTION_SEE_STATS}
            onPress={() => {
              setKomunikat(null);
              router.navigate('/stats');
            }}
          />
          <Button variant="glass" title={S.ACTION_CLOSE} onPress={() => setKomunikat(null)} />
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

/** Szybka akcja Startu (Figma 07): koło 56 px z podpisem; jedna kolumna to jeden cel dotyku. */
function Akcja({
  podpis,
  opis = podpis,
  ikona,
  czarne = false,
  disabled = false,
  onPress,
}: {
  podpis: string;
  opis?: string;
  ikona: ImageSourcePropType;
  czarne?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { color, text, space } = useTheme();
  const kolo = {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  } as const;
  const obraz = (
    <Image
      source={ikona}
      tintColor={czarne ? color.onPrimary : color.text}
      style={{ width: 24, height: 24 }}
    />
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={opis}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 72, // równe kolumny: środkowa jest na środku, skrajne przy brzegach
        minHeight: 48,
        alignItems: 'center',
        gap: space.xs,
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      {czarne ? (
        <View style={[kolo, { backgroundColor: color.primary }]}>{obraz}</View>
      ) : (
        <Glass interactive style={kolo}>
          {obraz}
        </Glass>
      )}
      <Text style={[text.caption, { color: color.textOnBg, fontSize: 13 }]}>{podpis}</Text>
    </Pressable>
  );
}
