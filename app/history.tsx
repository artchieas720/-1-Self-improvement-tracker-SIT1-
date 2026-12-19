import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Doba } from '@/domain/doba';
import { stanDnia, tygodnieMiesiaca } from '@/domain/kalendarz';
import { okres } from '@/domain/okres';
import { usePostep, useWpisyOkresu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Glass } from '@/ui/components/Glass';
import { IconButton } from '@/ui/components/IconButton';
import { LoadState } from '@/ui/components/LoadState';
import { etykietaOkresu } from '@/ui/format';
import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

// Odcienie fioletu przy „Wszystkie”: tekst ciemny na trzech jasnych (≥ 6:1), biały na najciemniejszym (4,9:1).
const ODCIENIE = ['#E6DFF2', '#C9B8E8', '#A488DA', '#8459CF'] as const;

const dzienTygodnia = (d: Doba) => new Date(`${d}T00:00:00Z`).getUTCDay();
const numer = (d: Doba) => Number(d.slice(8));
/** „25 października”. */
const dzienMiesiaca = (d: Doba) => `${numer(d)} ${S.MONTHS_OF[Number(d.slice(5, 7)) - 1]}`;

/** Historia z kalendarzem (ICK 13; F17): stan doby pokazany kolorem i symbolem, starsze doby tylko do odczytu. */
export default function HistoriaScreen() {
  const { color, text, space, size } = useTheme();
  const { goal } = useLocalSearchParams<{ goal?: string }>();
  const { dzis, postep, isError, refetch } = usePostep();
  const [filtr, setFiltr] = useState<string | undefined>(goal);
  const [wstecz, setWstecz] = useState(0);
  const [wybranyRecznie, setWybrany] = useState<Doba | null>(null);
  const o = okres('miesiac', dzis, wstecz);
  const wpisy = useWpisyOkresu(o.od, o.do, dzis, !!postep);

  if (!postep) return <LoadState isError={isError} onRetry={() => refetch()} />;

  const karta = { backgroundColor: color.surface, borderRadius: space.l, padding: space.m };
  const cele = postep.cele;
  const goalId = cele.some((c) => c.goal_id === filtr) ? filtr : undefined;
  const pierwszy = cele.reduce<Doba | null>(
    (s, c) => (s !== null && s < c.created_on ? s : c.created_on),
    null,
  );
  const przedPierwszym = !!pierwszy && o.od <= pierwszy.slice(0, 8) + '01'; // jak w Statystykach: nie cofamy poza miesiąc najstarszego celu
  const wybrany = wybranyRecznie ?? (wstecz === 0 ? dzis : null);
  const dane = wpisy.data ?? [];
  const wszystkieCele = !goalId;

  const kolory = (d: Doba) => {
    const st = stanDnia(d, dane, cele, dzis, goalId);
    if (st.rodzaj === 'wykonany') {
      const i = wszystkieCele ? Math.min(3, Math.ceil((st.wykonane / st.wszystkie) * 4) - 1) : 3;
      return { st, tlo: ODCIENIE[i], tekst: i === 3 ? color.onPrimary : color.text, znak: '✓' };
    }
    if (st.rodzaj === 'pominiety')
      return { st, tlo: color.errorChipBg, tekst: color.errorChipText, znak: '✕' };
    // przeszłe doby bez danych: jasnoszara kafelka, przyszłe tylko przerywany obrys
    return {
      st,
      tlo: d > dzis ? undefined : 'rgba(11,11,15,0.07)',
      tekst: color.textOnBg,
      znak: '',
    };
  };

  const opisDnia = (d: Doba) => {
    const { st } = kolory(d);
    const stan =
      st.rodzaj === 'wykonany'
        ? S.DAY_DONE_OF(dzienMiesiaca(d), st.wykonane, st.wszystkie)
        : st.rodzaj === 'pominiety'
          ? S.DAY_MISSED(dzienMiesiaca(d))
          : S.DAY_EMPTY(dzienMiesiaca(d));
    return stan;
  };

  const wstecz_ = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const zmienMiesiac = (n: number) => {
    setWstecz((w) => w + n);
    setWybrany(null);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: size.screenMargin,
        }}
      >
        <IconButton ikona={IKONY.wstecz} opis={S.ACTION_BACK} onPress={wstecz_} />
        <Text
          accessibilityRole="header"
          style={[text.h2, { color: color.text, flex: 1, textAlign: 'center' }]}
        >
          {S.HISTORY_TITLE}
        </Text>
        <View style={{ width: size.minTouch }} />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: size.screenMargin,
          paddingBottom: space.l,
          gap: space.m,
        }}
      >
        {cele.length === 0 ? (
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
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text
                accessibilityRole="header"
                accessibilityLiveRegion="polite"
                style={[text.h2, { color: color.text, flex: 1 }]}
              >
                {etykietaOkresu(o)}
              </Text>
              <IconButton
                ikona={IKONY.poprzedni}
                opis={S.PERIOD_PREV}
                disabled={przedPierwszym}
                onPress={() => zmienMiesiac(1)}
              />
              <IconButton
                ikona={IKONY.nastepny}
                opis={S.PERIOD_NEXT}
                disabled={wstecz === 0} // przyszłych miesięcy nie pokazujemy
                onPress={() => zmienMiesiac(-1)}
              />
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              accessibilityRole="tablist"
              contentContainerStyle={{ gap: space.s }}
              style={{ flexGrow: 0 }}
            >
              {[
                { id: undefined, nazwa: S.FILTER_ALL },
                ...cele.map((c) => ({ id: c.goal_id, nazwa: c.name })),
              ].map(({ id, nazwa }) => {
                const aktywny = id === goalId;
                const tresc = (
                  <Text
                    style={[
                      text.caption,
                      {
                        fontSize: 14,
                        fontWeight: '500',
                        color: aktywny ? color.onPrimary : color.text,
                      },
                    ]}
                  >
                    {nazwa}
                  </Text>
                );
                const styl = {
                  height: 32,
                  paddingHorizontal: 14,
                  justifyContent: 'center' as const,
                  borderRadius: 16,
                };
                return (
                  <Pressable
                    key={id ?? 'wszystkie'}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: aktywny }}
                    hitSlop={8}
                    onPress={() => setFiltr(id)}
                  >
                    {aktywny ? (
                      <View style={[styl, { backgroundColor: color.primary }]}>{tresc}</View>
                    ) : (
                      <Glass style={styl}>{tresc}</Glass>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>

            <Glass nadTrescia style={{ borderRadius: space.l, padding: space.m, gap: space.s }}>
              <View style={{ flexDirection: 'row' }}>
                {S.WEEKDAYS_SHORT.map((n) => (
                  <Text
                    key={n}
                    style={[text.caption, { color: color.textOnBg, flex: 1, textAlign: 'center' }]}
                  >
                    {n}
                  </Text>
                ))}
              </View>
              {tygodnieMiesiaca(o.od, o.do).map((tydzien, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: space.xs }}>
                  {tydzien.map((d, j) => {
                    if (!d) return <View key={j} style={{ flex: 1 }} />;
                    const { tlo, tekst, znak } = kolory(d);
                    const zaznaczony = d === wybrany;
                    return (
                      <Pressable
                        key={d}
                        accessibilityRole="button"
                        accessibilityLabel={opisDnia(d)}
                        accessibilityState={{ selected: zaznaczony }}
                        onPress={() => setWybrany(d)}
                        style={{
                          flex: 1,
                          aspectRatio: 1,
                          borderRadius: 12,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: tlo,
                          borderWidth: zaznaczony || d === dzis ? 2 : d > dzis ? 1 : 0,
                          borderStyle: d > dzis && !zaznaczony ? 'dashed' : 'solid',
                          borderColor: zaznaczony
                            ? color.primary
                            : d === dzis
                              ? color.text
                              : color.border,
                        }}
                      >
                        <Text style={[text.caption, { color: tekst, fontWeight: '600' }]}>
                          {numer(d)}
                        </Text>
                        {znak !== '' && (
                          <Text style={{ color: tekst, fontSize: 10, lineHeight: 12 }}>{znak}</Text>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: space.s,
                  paddingTop: space.s,
                }}
              >
                <Text style={[text.caption, { color: color.textOnBg }]}>
                  {`✕ ${S.LEGEND_MISSED}`}
                </Text>
                {wszystkieCele && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
                    <Text style={[text.caption, { color: color.textOnBg }]}>{S.LEGEND_LESS}</Text>
                    {ODCIENIE.map((c) => (
                      <View
                        key={c}
                        style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: c }}
                      />
                    ))}
                    <Text style={[text.caption, { color: color.textOnBg }]}>{S.LEGEND_MORE}</Text>
                  </View>
                )}
                <Text style={[text.caption, { color: color.textOnBg }]}>
                  {`✓ ${S.LEGEND_DONE}`}
                </Text>
              </View>
            </Glass>

            {wpisy.isError && !wpisy.data ? (
              <View style={[karta, { gap: space.s }]}>
                <Text accessibilityRole="alert" style={[text.body, { color: color.error }]}>
                  {`⚠ ${S.ERROR_LOAD}`}
                </Text>
                <Button title={S.ACTION_RETRY} onPress={() => void wpisy.refetch()} />
              </View>
            ) : !wpisy.data ? (
              <View style={karta}>
                <ActivityIndicator color={color.text} />
              </View>
            ) : (
              wybrany && (
                <DzienKarta
                  dzien={wybrany}
                  dzis={dzis}
                  stan={stanDnia(wybrany, dane, cele, dzis, goalId)}
                  cele={cele.filter(
                    (c) => c.created_on <= wybrany && (!goalId || c.goal_id === goalId),
                  )}
                  wpisy={dane.filter((w) => w.day === wybrany)}
                />
              )
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function DzienKarta(p: {
  dzien: Doba;
  dzis: Doba;
  stan: ReturnType<typeof stanDnia>;
  cele: { goal_id: string; name: string }[];
  wpisy: { goal_id: string; type: 'done' | 'missed' }[];
}) {
  const { color, text, space, size } = useTheme();
  const tytul = `${S.WEEKDAYS_FULL[dzienTygodnia(p.dzien)]}, ${dzienMiesiaca(p.dzien)}`;
  return (
    <View
      style={{
        backgroundColor: color.surface,
        borderRadius: space.l,
        padding: space.m,
        gap: space.xs,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <Text accessibilityRole="header" style={[text.h2, { color: color.text, flex: 1 }]}>
          {tytul.charAt(0).toLocaleUpperCase('pl') + tytul.slice(1)}
        </Text>
        <View
          style={{
            backgroundColor: color.successChipBg,
            borderRadius: size.radiusPill,
            paddingHorizontal: space.s,
            paddingVertical: space.xs,
          }}
        >
          <Text style={[text.caption, { color: color.success, fontWeight: '600' }]}>
            {`${p.stan.wykonane} z ${p.stan.wszystkie}`}
          </Text>
        </View>
      </View>
      {p.cele.map((c) => {
        const typ = p.wpisy.find((w) => w.goal_id === c.goal_id)?.type;
        const znak = typ === 'done' ? '✓' : typ === 'missed' ? '✕' : '–';
        const opis =
          typ === 'done' ? S.ENTRY_DONE : typ === 'missed' ? S.ENTRY_MISSED : S.ENTRY_NONE;
        return (
          <View
            key={c.goal_id}
            accessible
            accessibilityLabel={`${c.name}: ${opis}`}
            style={{
              minHeight: size.minTouch,
              flexDirection: 'row',
              alignItems: 'center',
              gap: space.s,
            }}
          >
            <Text style={[text.body, { fontSize: 15, color: color.text, width: 16 }]}>{znak}</Text>
            <Text style={[text.body, { fontSize: 15, color: color.text, flex: 1 }]}>{c.name}</Text>
            <Text style={[text.caption, { color: color.textSecondary }]}>{opis}</Text>
          </View>
        );
      })}
      {p.dzien < p.dzis && (
        <Text style={[text.caption, { color: color.textSecondary }]}>{S.DAY_CLOSED}</Text>
      )}
    </View>
  );
}
