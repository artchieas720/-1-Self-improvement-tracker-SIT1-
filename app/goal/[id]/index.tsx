import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { okres, type RodzajOkresu } from '@/domain/okres';
import { policz } from '@/domain/postep';
import { dodajDni } from '@/domain/doba';
import { delta } from '@/domain/wskaznik';
import { seriaCelu, zmianyWpisow } from '@/domain/wykres';
import { usePostep, useWpisyCelu, useZmianaWpisu, type ZmianaWpisu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Chip } from '@/ui/components/Chip';
import { DeleteGoalSheet } from '@/ui/components/DeleteGoal';
import { EntryToast, type Komunikat } from '@/ui/components/EntryToast';
import { Glass } from '@/ui/components/Glass';
import { IconButton } from '@/ui/components/IconButton';
import { LoadState } from '@/ui/components/LoadState';
import { ReminderStatus } from '@/ui/components/ReminderStatus';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { UndoSheet } from '@/ui/components/UndoSheet';
import { krotka, Wykres } from '@/ui/components/Wykres';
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
  // dzisiejsze zaliczenie siedzi w dolnym pasku, nie na liście
  const lista = wszystkie
    .filter((w) => w.day < dzis)
    .reverse()
    .slice(0, OSTATNIE_WPISY);
  const zmiany = zmianyWpisow(wszystkie, dzis, cel.today_done);
  const wczoraj = dodajDni(dzis, -1);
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
          paddingBottom: 72 + 3 * space.m + space.l, // miejsce pod pływającym paskiem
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
            style={[text.body, { color: color.text, textAlign: 'center' }]}
          >
            {cel.name}
          </Text>
          {cel.description ? (
            <Text style={[text.body, { color: color.textOnBg, textAlign: 'center' }]}>
              {cel.description}
            </Text>
          ) : null}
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

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.s }}>
          {(
            [
              ['tydzien', S.PERIOD_WEEK],
              ['miesiac', S.PERIOD_MONTH],
              ['rok', S.PERIOD_YEAR],
            ] as const
          ).map(([k, nazwa]) => {
            const wybrana = k === rodzaj;
            const pigulka = {
              height: 36,
              paddingHorizontal: space.m,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
            } as const;
            return (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityState={{ selected: wybrana }}
                hitSlop={6}
                onPress={() => setRodzaj(k)}
              >
                {wybrana ? (
                  <View style={[pigulka, { backgroundColor: color.primary }]}>
                    <Text style={[text.caption, { color: color.onPrimary }]}>{nazwa}</Text>
                  </View>
                ) : (
                  <Glass style={pigulka}>
                    <Text style={[text.caption, { color: color.text }]}>{nazwa}</Text>
                  </Glass>
                )}
              </Pressable>
            );
          })}
        </View>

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
              const wykonanie = w.type === 'done';
              const typ = wykonanie ? S.ENTRY_DONE_SHORT : S.ENTRY_MISSED_SHORT;
              const zm = zmiany.get(w.day) ?? 0;
              return (
                <View key={w.day}>
                  {w.day === wczoraj && (
                    <Text style={[text.caption, { color: color.textSecondary }]}>
                      {S.YESTERDAY}
                    </Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${data(w.day)}: ${typ}, ${zmianaPkt(zm)}`}
                    // starszy wpis pokazuje 09a (zamknięta doba)
                    onPress={() => setCofany({ ...wpis, dzis: w.day, done: false })}
                    style={[wiersz, { gap: space.s, minHeight: size.minTouch + 8 }]}
                  >
                    <View style={kolo(40, wykonanie ? color.successChipBg : color.errorChipBg)}>
                      {wykonanie ? (
                        <Image
                          source={IKONY.check}
                          tintColor={color.success}
                          style={{ width: 18, height: 18 }}
                        />
                      ) : (
                        <Text style={[text.label, { color: color.errorChipText }]}>✕</Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[text.label, { color: color.text }]}>{typ}</Text>
                      <Text style={[text.caption, { color: color.textSecondary }]}>
                        {krotka(w.day)}
                      </Text>
                    </View>
                    <Text style={[text.label, { color: wykonanie ? color.success : color.error }]}>
                      {zmianaPkt(zm)}
                    </Text>
                  </Pressable>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          left: size.screenMargin,
          right: size.screenMargin,
          bottom: space.m,
        }}
      >
        {cel.today_done ? (
          <Glass
            nadTrescia
            style={{
              height: 72,
              borderRadius: space.l + space.xs,
              flexDirection: 'row',
              alignItems: 'center',
              gap: space.s + space.xs,
              paddingHorizontal: space.m,
            }}
          >
            <View style={kolo(40, color.success)}>
              <Image
                source={IKONY.check}
                tintColor={color.onPrimary}
                style={{ width: 20, height: 20 }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[text.label, { color: color.text }]}>{S.STATUS_DONE_TODAY}</Text>
              <Text style={[text.caption, { color: color.textOnBg }]}>{S.GOAL_UNDO_UNTIL}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={S.ACTION_UNDO_TODAY}
              accessibilityState={{ disabled: zapis, busy: zapis }}
              disabled={zapis}
              hitSlop={6}
              onPress={() => setCofany({ ...wpis, done: false })}
              style={[
                wiersz,
                {
                  gap: space.xs,
                  height: 44,
                  paddingHorizontal: space.m,
                  borderRadius: 22,
                  backgroundColor: 'rgba(11,11,15,0.06)',
                  opacity: zapis ? 0.5 : 1,
                },
              ]}
            >
              <Image
                source={IKONY.cofnij}
                tintColor={color.text}
                style={{ width: 16, height: 16 }}
              />
              <Text style={[text.caption, { color: color.text }]}>
                {zapis ? S.STATUS_SAVING : S.ACTION_UNDO_SHORT}
              </Text>
            </Pressable>
          </Glass>
        ) : (
          <Button
            title={S.ACTION_COMPLETE_TODAY}
            loading={zapis}
            loadingTitle={S.STATUS_SAVING}
            onPress={() => wyslij({ ...wpis, done: true })}
          />
        )}
      </View>

      {komunikat && (
        <EntryToast
          komunikat={komunikat}
          bottom={72 + 2 * space.m} // nad pływającym paskiem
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
