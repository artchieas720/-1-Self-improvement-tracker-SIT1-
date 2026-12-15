import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { mozeCofnac } from '@/domain/doba';
import { policz, ustawZaliczenie } from '@/domain/postep';
import { isNetworkError } from '@/logic/authErrors';
import { usePostep, useZmianaWpisu, type ZmianaWpisu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { GoalRow } from '@/ui/components/GoalRow';
import { Sheet } from '@/ui/components/Sheet';
import { Toast } from '@/ui/components/Toast';
import { godzina, liczba, pkt, zmianaPkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Komunikat = { zmiana: ZmianaWpisu; error?: unknown };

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

  if (!postep) {
    return (
      <SafeAreaView
        style={{ flex: 1, justifyContent: 'center', paddingHorizontal: size.screenMargin }}
      >
        {isError ? (
          <View style={[karta, { gap: space.s }]}>
            <Text accessibilityRole="alert" style={[text.body, { color: color.error }]}>
              {`⚠ ${S.ERROR_LOAD}`}
            </Text>
            <Button title={S.ACTION_RETRY} onPress={() => refetch()} />
          </View>
        ) : (
          <ActivityIndicator color={color.text} />
        )}
      </SafeAreaView>
    );
  }

  const wynik = policz(postep, dzis);
  const [calkowita, ulamek] = liczba(wynik.ogolny).split(',');
  const celKomunikatu = wynik.cele.find((c) => c.goal_id === komunikat?.zmiana.goalId);
  // Zapis mógł dotrzeć mimo zgubionej odpowiedzi; gdy odczyt to pokaże, błąd zmienia się w potwierdzenie.
  const niezapisane = !!komunikat?.error && celKomunikatu?.today_done !== komunikat.zmiana.done;
  const komplet =
    !!komunikat?.zmiana.done &&
    !niezapisane &&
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
        <View style={{ alignItems: 'flex-end' }}>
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

        {nieaktualneOd && (
          <View style={karta}>
            <Text style={[text.body, { color: color.error }]}>
              {`⚠ ${S.STALE(godzina(nieaktualneOd))}`}
            </Text>
            <Button variant="text" title={S.ACTION_RETRY} onPress={() => refetch()} />
          </View>
        )}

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
                  onOpen={() =>
                    router.push({ pathname: '/goal/[id]/edit', params: { id: c.goal_id } })
                  }
                  onComplete={() => wyslij({ ...wpis, done: true })}
                  onUndo={() => setCofany({ ...wpis, done: false })}
                />
              );
            })}
          </View>
        )}
      </ScrollView>

      {komunikat && !komplet && (
        <Toast
          key={`${komunikat.zmiana.goalId}-${komunikat.zmiana.done}-${niezapisane}`}
          {...trescKomunikatu(komunikat)}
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

      {cofany && trescCofania(cofany)}
    </SafeAreaView>
  );

  function trescKomunikatu({ zmiana, error }: Komunikat) {
    if (niezapisane) {
      return {
        error: true,
        title: isNetworkError(error) ? S.ERROR_NOT_SAVED_NETWORK : S.ERROR_NOT_SAVED,
        body: S.NOT_SAVED_BODY(zmiana.name),
        action: { title: S.ACTION_RETRY, onPress: () => wyslij(zmiana) },
      };
    }
    if (!zmiana.done) return { title: S.UNDONE(zmiana.name) };
    return {
      title: S.SAVED(zmiana.name, zmianaPkt(celKomunikatu?.zmianaDzis ?? 0)),
      action: {
        title: S.ACTION_UNDO_TODAY,
        onPress: () => {
          setKomunikat(null);
          setCofany({ ...zmiana, done: false });
        },
      },
    };
  }

  function trescCofania(zmiana: ZmianaWpisu) {
    const zamknij = () => setCofany(null);
    if (!mozeCofnac(zmiana.dzis, dzis)) {
      return (
        <Sheet title={S.UNDO_CLOSED_TITLE} onClose={zamknij}>
          <Text style={[text.body, { color: color.text, textAlign: 'center' }]}>
            {S.UNDO_CLOSED_BODY}
          </Text>
          <Button title={S.ACTION_UNDERSTOOD} onPress={zamknij} />
        </Sheet>
      );
    }
    const po = policz(ustawZaliczenie(postep!, zmiana.goalId, dzis, false), dzis);
    const wskaznikW = (w: typeof wynik) =>
      pkt(w.cele.find((c) => c.goal_id === zmiana.goalId)?.wskaznik ?? 100);
    return (
      <Sheet title={S.UNDO_TITLE} onClose={zamknij}>
        <Text style={[text.label, { color: color.text, textAlign: 'center' }]}>{zmiana.name}</Text>
        {[
          [S.METRIC_GOAL, wskaznikW(wynik), wskaznikW(po)],
          [S.METRIC_OVERALL, pkt(wynik.ogolny), pkt(po.ogolny)],
          [S.METRIC_SATURATION, `${wynik.kolory}%`, `${po.kolory}%`],
        ].map(([nazwa, przed, potem]) => (
          <View
            key={nazwa}
            accessible
            style={{ flexDirection: 'row', justifyContent: 'space-between' }}
          >
            <Text style={[text.body, { color: color.textSecondary }]}>{nazwa}</Text>
            <Text style={[text.label, { color: color.text }]}>{`${przed} → ${potem}`}</Text>
          </View>
        ))}
        <Text style={[text.caption, { color: color.textSecondary, textAlign: 'center' }]}>
          {S.UNDO_BODY}
        </Text>
        <Button
          title={S.ACTION_UNDO_TODAY}
          onPress={() => {
            zamknij();
            wyslij(zmiana);
          }}
        />
        <Button variant="text" color={color.text} title={S.ACTION_KEEP} onPress={zamknij} />
      </Sheet>
    );
  }
}

function Chip({ tekst, kolor, tlo }: { tekst: string; kolor: string; tlo: string }) {
  const { text, space } = useTheme();
  return (
    <View
      style={{
        backgroundColor: tlo,
        borderRadius: space.m,
        paddingHorizontal: space.m,
        paddingVertical: space.s,
      }}
    >
      <Text style={[text.caption, { color: kolor }]}>{tekst}</Text>
    </View>
  );
}
