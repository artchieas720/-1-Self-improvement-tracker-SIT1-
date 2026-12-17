import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { okres, type RodzajOkresu } from '@/domain/okres';
import { ostatnieWpisy, policz } from '@/domain/postep';
import { delta } from '@/domain/wskaznik';
import { seriaCelu } from '@/domain/wykres';
import { usePostep, useWpisyCelu, useZmianaWpisu, type ZmianaWpisu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { DeleteGoalSheet } from '@/ui/components/DeleteGoal';
import { EntryToast, type Komunikat } from '@/ui/components/EntryToast';
import { Glass } from '@/ui/components/Glass';
import { IconButton } from '@/ui/components/IconButton';
import { LoadState } from '@/ui/components/LoadState';
import { ReminderStatus } from '@/ui/components/ReminderStatus';
import { Segment } from '@/ui/components/Segment';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { UndoSheet } from '@/ui/components/UndoSheet';
import { Wykres } from '@/ui/components/Wykres';
import { data, liczba, pkt, przypomnienie, skrot, zmianaPkt } from '@/ui/format';
import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

const OSTATNIE_WPISY = 7;

/** Szczegóły celu (ICK 09, 09a; F08, F10, F12). */
export default function GoalDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { color, text, space, size } = useTheme();
  const { dzis, postep, isError, nieaktualneOd, refetch } = usePostep();
  const wpisy = useWpisyCelu(id, dzis, !!postep);
  const [rodzaj, setRodzaj] = useState<RodzajOkresu>('miesiac');
  const [menu, setMenu] = useState(false);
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
  const wszystkie = wpisy.data ?? [];
  const lista = ostatnieWpisy(
    cel.today_done,
    wszystkie
      .filter((w) => w.day < dzis)
      .reverse()
      .slice(0, OSTATNIE_WPISY),
    dzis,
  );
  const seria = seriaCelu(wszystkie, cel.created_on, dzis, cel.today_done, okres(rodzaj, dzis).od);
  const odSkutecznosci = cel.done_count + cel.missed_count;
  const odStartu = delta(100, cel.wskaznik);
  const wiersz = { flexDirection: 'row', alignItems: 'center', minHeight: size.minTouch } as const;
  const kolo = (rozmiar: number, tlo: string) =>
    ({
      width: rozmiar,
      height: rozmiar,
      borderRadius: rozmiar / 2,
      backgroundColor: tlo,
      alignItems: 'center',
      justifyContent: 'center',
    }) as const;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: size.screenMargin,
          paddingBottom: 2 * space.xxl,
          gap: space.l,
        }}
      >
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <IconButton ikona={IKONY.wstecz} opis={S.ACTION_BACK} onPress={wroc} />
          <IconButton
            ikona={IKONY.wiecej}
            opis={S.GOAL_MENU(cel.name)}
            onPress={() => setMenu((m) => !m)}
          />
        </View>

        {menu && (
          <View style={[karta, { paddingVertical: space.xs }]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMenu(false);
                router.push({ pathname: '/goal/[id]/edit', params: { id: cel.goal_id } });
              }}
              style={[wiersz, { gap: space.s }]}
            >
              <Image
                source={IKONY.edytuj}
                tintColor={color.text}
                style={{ width: 20, height: 20 }}
              />
              <Text style={[text.body, { color: color.text }]}>{S.EDIT_GOAL_TITLE}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={zapis}
              onPress={() => {
                setMenu(false);
                setUsuwanie(true);
              }}
              style={[wiersz, { gap: space.s, opacity: zapis ? 0.4 : 1 }]}
            >
              <Image
                source={IKONY.usun}
                tintColor={color.error}
                style={{ width: 20, height: 20 }}
              />
              <Text style={[text.body, { color: color.error }]}>{S.ACTION_DELETE_GOAL}</Text>
            </Pressable>
          </View>
        )}

        <View style={{ alignItems: 'center', gap: space.s }}>
          <View style={kolo(56, color.inicjalyBg)}>
            <Text style={[text.label, { color: color.inicjaly }]}>{skrot(cel.name)}</Text>
          </View>
          <Text
            accessibilityRole="header"
            style={[text.h2, { color: color.text, textAlign: 'center' }]}
          >
            {cel.name}
          </Text>
          {cel.description ? (
            <Text style={[text.body, { color: color.textOnBg, textAlign: 'center' }]}>
              {cel.description}
            </Text>
          ) : null}
          <Text style={[text.caption, { color: color.textOnBg }]}>{S.METRIC_GOAL}</Text>
          <Text
            accessibilityLabel={`${S.METRIC_GOAL} ${pkt(cel.wskaznik)}`}
            style={[text.display, { color: color.text }]}
          >
            {calkowita}
            <Text style={text.h2}>{`,${ulamek} pkt`}</Text>
          </Text>
          <Chip
            tlo={odStartu > 0 ? color.successChipBg : undefined}
            kolor={odStartu > 0 ? color.success : color.textOnBg}
            tekst={S.SINCE_START(zmianaPkt(odStartu))}
          />
        </View>

        {nieaktualneOd && <StaleBanner od={nieaktualneOd} onRetry={() => refetch()} />}

        {!cel.today_done && (
          <Button
            title={S.ACTION_COMPLETE_TODAY}
            loading={zapis}
            loadingTitle={S.STATUS_SAVING}
            onPress={() => wyslij({ ...wpis, done: true })}
          />
        )}

        <Segment
          opcje={
            [
              ['tydzien', S.PERIOD_WEEK],
              ['miesiac', S.PERIOD_MONTH],
              ['rok', S.PERIOD_YEAR],
            ] as const
          }
          wybrana={rodzaj}
          onChange={setRodzaj}
        />

        <View style={karta}>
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
          ) : (
            <Wykres key={rodzaj} seria={seria} />
          )}
        </View>

        <View style={[karta, { flexDirection: 'row', paddingHorizontal: space.s }]}>
          {[
            [String(cel.done_count), S.COUNT_DONE, color.text],
            [String(cel.missed_count), S.COUNT_MISSED, color.error],
            [S.GOAL_DAYS_OF(cel.done_count, odSkutecznosci), S.GOAL_EFFICIENCY, color.text],
          ].map(([wartosc, nazwa, kolor], i) => (
            <View
              key={nazwa}
              accessible
              style={{
                flex: 1,
                alignItems: 'center',
                borderLeftWidth: i > 0 ? 1 : 0,
                borderColor: color.border,
              }}
            >
              <Text style={[text.label, { color: kolor, textAlign: 'center' }]}>{wartosc}</Text>
              <Text style={[text.caption, { color: color.textSecondary, textAlign: 'center' }]}>
                {nazwa}
              </Text>
            </View>
          ))}
        </View>

        <View style={[karta, { gap: space.s }]}>
          <View style={[wiersz, { gap: space.s }]}>
            <Image
              source={IKONY.dzwonek}
              tintColor={color.text}
              style={{ width: 20, height: 20 }}
            />
            <Text style={[text.body, { color: color.text }]}>
              {godz ? S.REMINDER_AT(godz) : S.REMINDER_NONE}
            </Text>
          </View>
          {godz && <ReminderStatus goalId={cel.goal_id} />}
        </View>

        <View style={[karta, { gap: space.xs }]}>
          <Text accessibilityRole="header" style={[text.h2, { color: color.text }]}>
            {S.HISTORY_TITLE}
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
              const dzisiejszy = w.day === dzis;
              const wykonanie = w.type === 'done';
              const typ = wykonanie ? S.ENTRY_DONE : S.ENTRY_MISSED;
              const tytul = dzisiejszy ? S.STATUS_DONE_TODAY : typ;
              return (
                <View key={w.day} style={[wiersz, { gap: space.s, minHeight: size.minTouch + 8 }]}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${dzisiejszy ? S.TODAY : data(w.day)}: ${tytul}`}
                    // dzisiejsze wykonanie cofa pigułka obok, starszy wpis pokazuje 09a
                    disabled={dzisiejszy}
                    onPress={() => setCofany({ ...wpis, dzis: w.day, done: false })}
                    style={[wiersz, { flex: 1, gap: space.s }]}
                  >
                    <View
                      style={kolo(
                        36,
                        dzisiejszy
                          ? color.primary
                          : wykonanie
                            ? color.successChipBg
                            : color.errorChipBg,
                      )}
                    >
                      {wykonanie ? (
                        <Image
                          source={IKONY.check}
                          tintColor={dzisiejszy ? color.onPrimary : color.success}
                          style={{ width: 18, height: 18 }}
                        />
                      ) : (
                        <Text style={[text.label, { color: color.errorChipText }]}>✕</Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[text.label, { color: color.text }]}>{tytul}</Text>
                      <Text style={[text.caption, { color: color.textSecondary }]}>
                        {dzisiejszy ? S.GOAL_UNDO_UNTIL : data(w.day)}
                      </Text>
                    </View>
                  </Pressable>
                  {dzisiejszy && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ disabled: zapis, busy: zapis }}
                      disabled={zapis}
                      onPress={() => setCofany({ ...wpis, done: false })}
                      style={{ opacity: zapis ? 0.5 : 1 }}
                    >
                      <Glass
                        interactive
                        style={[
                          wiersz,
                          {
                            gap: space.xs,
                            paddingHorizontal: space.m,
                            borderRadius: size.minTouch / 2,
                          },
                        ]}
                      >
                        <Image
                          source={IKONY.cofnij}
                          tintColor={color.text}
                          style={{ width: 16, height: 16 }}
                        />
                        <Text style={[text.caption, { color: color.text }]}>
                          {zapis ? S.STATUS_SAVING : S.ACTION_UNDO_TODAY}
                        </Text>
                      </Glass>
                    </Pressable>
                  )}
                </View>
              );
            })
          )}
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
