import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  type ImageSourcePropType,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { okres, type RodzajOkresu, statystykiOkresu, wykonaniaNaDzien } from '@/domain/okres';
import { policz } from '@/domain/postep';
import { useLicznikiOkresu, usePostep, useWpisyOkresu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { IconButton } from '@/ui/components/IconButton';
import { LoadState } from '@/ui/components/LoadState';
import { Segment } from '@/ui/components/Segment';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { dataSlownie, etykietaOkresu, ile, odmiana, skrot } from '@/ui/format';
import { IKONY } from '@/ui/ikony';
import { useMiejsceNaPasek } from '@/ui/components/TabBar';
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
  const miejsceNaPasek = useMiejsceNaPasek();
  const { goal } = useLocalSearchParams<{ goal?: string }>();
  const { dzis, postep, isError, nieaktualneOd, refetch } = usePostep();
  const [rodzaj, setRodzaj] = useState<RodzajOkresu>('miesiac');
  const [wstecz, setWstecz] = useState(0);
  const o = okres(rodzaj, dzis, wstecz);
  const liczniki = useLicznikiOkresu(o.od, o.do, dzis, !!postep);
  const wpisy = useWpisyOkresu(o.od, o.do, dzis, !!postep);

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
          paddingBottom: miejsceNaPasek,
          gap: space.l,
        }}
      >
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
            {S.TAB_STATS}
          </Text>
          <IconButton
            ikona={IKONY.kalendarz}
            opis={S.HISTORY_TITLE}
            onPress={() => router.push('/history')}
          />
        </View>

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
            <Segment
              opcje={RODZAJE}
              wybrana={rodzaj}
              onChange={(r) => {
                setRodzaj(r);
                setWstecz(0);
              }}
            />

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
                <View style={[karta, { gap: space.s }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text
                      accessibilityRole="header"
                      accessibilityLiveRegion="polite"
                      style={[text.caption, { color: color.textSecondary, flex: 1 }]}
                    >
                      {etykietaOkresu(o)}
                    </Text>
                    <Strzalka
                      ikona={IKONY.poprzedni}
                      opis={S.PERIOD_PREV}
                      wylaczona={przedPierwszym}
                      onPress={() => setWstecz((w) => w + 1)}
                    />
                    <Strzalka
                      ikona={IKONY.nastepny}
                      opis={S.PERIOD_NEXT}
                      wylaczona={wstecz === 0} // przyszłych okresów nie pokazujemy
                      onPress={() => setWstecz((w) => w - 1)}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.s }}>
                    <Text
                      style={[
                        text.h1,
                        { fontSize: 48, lineHeight: 56, fontWeight: '700', color: color.text },
                      ]}
                    >
                      {st.wykonania}
                    </Text>
                    <Text style={[text.h2, { color: color.text }]}>
                      {odmiana(st.wykonania, S.FORMS_DONE)}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
                    <Chip
                      tekst={ile(st.pominiecia, S.FORMS_MISSED)}
                      kolor={color.errorChipText}
                      tlo={color.errorChipBg}
                    />
                    <Chip
                      tekst={`${st.wykonania} z ${st.wykonania + st.pominiecia}`}
                      kolor={color.link}
                      tlo={color.wykresBg}
                    />
                    <Chip
                      tekst={`${S.METRIC_SATURATION} ${policz(postep, dzis).kolory}%`}
                      kolor={color.inicjaly}
                      tlo={color.inicjalyBg}
                    />
                  </View>
                  {st.wykonania + st.pominiecia === 0 && (
                    <Text style={[text.body, { color: color.textSecondary }]}>
                      {przedPierwszym && st.pierwszyCel
                        ? S.STATS_BEFORE_FIRST(dataSlownie(st.pierwszyCel))
                        : S.STATS_EMPTY}
                    </Text>
                  )}
                  {rodzaj !== 'rok' && wpisy.data && (
                    <Slupki
                      dni={wykonaniaNaDzien(wpisy.data, o.od, o.do, filtr?.goal_id)}
                      dzis={dzis}
                      celow={filtr ? 1 : postep.cele.length}
                      tydzien={rodzaj === 'tydzien'}
                    />
                  )}
                </View>

                {!filtr && (
                  <View style={[karta, { gap: space.m }]}>
                    <Text style={[text.h2, { color: color.text }]}>{S.STATS_PER_GOAL}</Text>
                    {st.cele.map((c) => (
                      <View
                        key={c.goal_id}
                        accessible
                        style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}
                      >
                        <View
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 20,
                            backgroundColor: color.inicjalyBg,
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Text style={[text.label, { fontSize: 15, color: color.inicjaly }]}>
                            {skrot(c.name)}
                          </Text>
                        </View>
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text style={[text.label, { color: color.text }]}>{c.name}</Text>
                          {/* Bez procentów: % pokazujemy tylko przy Kolorach. */}
                          <View style={{ height: 6, borderRadius: 3, backgroundColor: '#EEEEF1' }}>
                            <View
                              style={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: color.kolory,
                                width: `${(100 * c.wykonania) / Math.max(1, ...st.cele.map((x) => x.wykonania))}%`,
                              }}
                            />
                          </View>
                          <Text style={[text.caption, { color: color.textSecondary }]}>
                            {`${ile(c.wykonania, S.FORMS_DONE)} · ${ile(c.pominiecia, S.FORMS_MISSED)}`}
                          </Text>
                        </View>
                        <Text style={[text.h2, { color: color.text }]}>{c.wykonania}</Text>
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

function Strzalka(p: {
  ikona: ImageSourcePropType;
  opis: string;
  wylaczona: boolean;
  onPress: () => void;
}) {
  const { color, size } = useTheme();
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
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: '#F3F3F5',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image
          source={p.ikona}
          tintColor={p.wylaczona ? color.onPrimaryDisabled : color.text}
          style={{ width: 20, height: 20 }}
        />
      </View>
    </Pressable>
  );
}

/** Słupki wykonań dzień po dniu; liczby są w tekście karty, więc czytnik je pomija. */
function Slupki(p: {
  dni: { dzien: string; liczba: number }[];
  dzis: string;
  celow: number;
  tydzien: boolean;
}) {
  const { color, text } = useTheme();
  const numer = (i: number) => Number(p.dni[i].dzien.slice(8));
  const ostatni = p.dni.length - 1;
  const etykiety = p.tydzien
    ? p.dni.map((d) => S.WEEKDAYS_SHORT[(new Date(`${d.dzien}T00:00:00Z`).getUTCDay() + 6) % 7])
    : [numer(0), numer(Math.floor(ostatni / 2)), numer(ostatni)];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ gap: 4 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 80 }}>
        {p.dni.map((d) => {
          const aktywny = d.dzien <= p.dzis && d.liczba > 0;
          return (
            <View
              key={d.dzien}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: 80 }}
            >
              {aktywny ? (
                <View
                  style={{
                    width: p.tydzien ? 8 : 4,
                    borderRadius: 2,
                    height: Math.max(6, (80 * d.liczba) / Math.max(1, p.celow)),
                    backgroundColor: d.dzien === p.dzis ? color.text : color.wykres,
                  }}
                />
              ) : (
                // kropka na przerywanej linii: dzień bez wykonań albo przyszły
                <View
                  style={{
                    width: 4,
                    height: 3,
                    borderRadius: 1.5,
                    backgroundColor: d.dzien === p.dzis ? color.text : '#D1D1D6',
                  }}
                />
              )}
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {etykiety.map((e, i) => (
          <Text key={i} style={[text.caption, { color: color.textSecondary }]}>
            {e}
          </Text>
        ))}
      </View>
    </View>
  );
}
