import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { okres, type RodzajOkresu, statystykiOkresu } from '@/domain/okres';
import { useLicznikiOkresu, usePostep } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { LoadState } from '@/ui/components/LoadState';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { dataSlownie, etykietaOkresu, ile, odmiana } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

const RODZAJE: [RodzajOkresu, string][] = [
  ['tydzien', S.PERIOD_WEEK],
  ['miesiac', S.PERIOD_MONTH],
  ['rok', S.PERIOD_YEAR],
];

/** Statystyki (ICK 12, 12a; F16): wykonania i pominięcia w tygodniu, miesiącu albo roku. */
export default function StatystykiScreen() {
  const { color, text, space, size } = useTheme();
  const { goal } = useLocalSearchParams<{ goal?: string }>();
  const { dzis, postep, isError, nieaktualneOd, refetch } = usePostep();
  const [rodzaj, setRodzaj] = useState<RodzajOkresu>('miesiac');
  const [wstecz, setWstecz] = useState(0);
  const o = okres(rodzaj, dzis, wstecz);
  const liczniki = useLicznikiOkresu(o.od, o.do, dzis, !!postep);

  if (!postep) return <LoadState isError={isError} onRetry={() => refetch()} />;

  const karta = { backgroundColor: color.surface, borderRadius: space.l, padding: space.m };
  const filtr = goal ? postep.cele.find((c) => c.goal_id === goal) : undefined;
  const st = liczniki.data && statystykiOkresu(filtr ? [filtr] : postep.cele, liczniki.data);
  const przedPierwszym = !!st?.pierwszyCel && o.do < st.pierwszyCel;
  const nieaktualne =
    nieaktualneOd ??
    (liczniki.data && (liczniki.isError || liczniki.failureCount > 0)
      ? new Date(liczniki.dataUpdatedAt)
      : null);
  const odswiez = () => {
    void refetch();
    void liczniki.refetch();
  };

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: size.screenMargin,
          paddingBottom: space.xxl,
          gap: space.l,
        }}
      >
        <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
          {S.TAB_STATS}
        </Text>

        {postep.cele.length === 0 ? (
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
          <>
            <View
              accessibilityRole="tablist"
              style={{
                flexDirection: 'row',
                backgroundColor: color.surface,
                borderRadius: size.radiusPill,
                padding: space.xs,
              }}
            >
              {RODZAJE.map(([r, nazwa]) => {
                const wybrany = r === rodzaj;
                return (
                  <Pressable
                    key={r}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: wybrany }}
                    onPress={() => {
                      setRodzaj(r);
                      setWstecz(0);
                    }}
                    style={{
                      flex: 1,
                      minHeight: size.minTouch,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: size.minTouch / 2,
                      backgroundColor: wybrany ? color.primary : color.surface,
                    }}
                  >
                    <Text style={[text.label, { color: wybrany ? color.onPrimary : color.text }]}>
                      {nazwa}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Strzalka
                znak="‹"
                opis={S.PERIOD_PREV}
                wylaczona={przedPierwszym}
                onPress={() => setWstecz((w) => w + 1)}
              />
              <Text
                accessibilityRole="header"
                accessibilityLiveRegion="polite"
                style={[text.h2, { color: color.text, flex: 1, textAlign: 'center' }]}
              >
                {etykietaOkresu(o)}
              </Text>
              <Strzalka
                znak="›"
                opis={S.PERIOD_NEXT}
                wylaczona={wstecz === 0} // przyszłych okresów nie pokazujemy
                onPress={() => setWstecz((w) => w - 1)}
              />
            </View>

            {filtr && (
              <View style={[karta, { gap: space.xs }]}>
                <Text style={[text.label, { color: color.text }]}>
                  {S.STATS_FILTER(filtr.name)}
                </Text>
                <Button
                  variant="text"
                  title={S.ACTION_ALL_GOALS}
                  onPress={() => router.setParams({ goal: undefined })}
                />
              </View>
            )}

            {nieaktualne && <StaleBanner od={nieaktualne} onRetry={odswiez} />}

            {!st ? (
              <View style={[karta, { gap: space.s }]}>
                {liczniki.isError ? (
                  <>
                    <Text accessibilityRole="alert" style={[text.body, { color: color.error }]}>
                      {`⚠ ${S.ERROR_LOAD_STATS}`}
                    </Text>
                    <Button title={S.ACTION_RETRY} onPress={odswiez} />
                  </>
                ) : (
                  <ActivityIndicator color={color.text} />
                )}
              </View>
            ) : (
              <>
                <View style={[karta, { gap: space.m }]}>
                  <Text style={[text.h2, { color: color.text }]}>{S.STATS_TOTAL}</Text>
                  <View
                    accessible
                    accessibilityLabel={`${ile(st.wykonania, S.FORMS_DONE)}, ${ile(st.pominiecia, S.FORMS_MISSED)}`}
                    style={{ flexDirection: 'row', gap: space.m }}
                  >
                    <Licznik liczba={st.wykonania} formy={S.FORMS_DONE} znak="✓" />
                    <Licznik liczba={st.pominiecia} formy={S.FORMS_MISSED} znak="✕" />
                  </View>
                  {st.wykonania + st.pominiecia === 0 && (
                    <Text style={[text.body, { color: color.textSecondary }]}>
                      {przedPierwszym && st.pierwszyCel
                        ? S.STATS_BEFORE_FIRST(dataSlownie(st.pierwszyCel))
                        : S.STATS_EMPTY}
                    </Text>
                  )}
                </View>

                {!filtr && (
                  <View style={[karta, { gap: space.s }]}>
                    <Text style={[text.h2, { color: color.text }]}>{S.STATS_PER_GOAL}</Text>
                    {st.cele.map((c) => (
                      <View key={c.goal_id} accessible style={{ minHeight: size.minTouch }}>
                        <Text style={[text.label, { color: color.text }]}>{c.name}</Text>
                        <Text style={[text.caption, { color: color.textSecondary }]}>
                          {`${ile(c.wykonania, S.FORMS_DONE)} · ${ile(c.pominiecia, S.FORMS_MISSED)}`}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Strzalka(p: { znak: string; opis: string; wylaczona: boolean; onPress: () => void }) {
  const { color, text, size } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={p.opis}
      accessibilityState={{ disabled: p.wylaczona }}
      disabled={p.wylaczona}
      onPress={p.onPress}
      style={{
        width: size.minTouch,
        height: size.minTouch,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: size.minTouch / 2,
        backgroundColor: color.surface,
      }}
    >
      <Text style={[text.h2, { color: p.wylaczona ? color.onPrimaryDisabled : color.text }]}>
        {p.znak}
      </Text>
    </Pressable>
  );
}

function Licznik(p: { liczba: number; formy: readonly [string, string, string]; znak: string }) {
  const { color, text } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Text style={[text.h1, { color: color.text }]}>{p.liczba}</Text>
      <Text style={[text.caption, { color: color.textSecondary }]}>
        {`${p.znak} ${odmiana(p.liczba, p.formy)}`}
      </Text>
    </View>
  );
}
