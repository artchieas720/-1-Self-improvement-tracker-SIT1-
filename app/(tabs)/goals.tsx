import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { policz } from '@/domain/postep';
import { usePostep } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { DeleteGoalSheet } from '@/ui/components/DeleteGoal';
import { LoadState } from '@/ui/components/LoadState';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { Toast } from '@/ui/components/Toast';
import { data, pkt, przypomnienie } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Wybrany = { goalId: string; name: string };

/** Zakładka Cele (ICK 11, F08): wszystkie cele ze wskaźnikiem i godziną, menu akcji przy celu. */
export default function CeleScreen() {
  const { color, text, space, size } = useTheme();
  const { dzis, postep, isError, nieaktualneOd, refetch } = usePostep();
  // Menu rozwija się pod wierszem, a nie w osobnym oknie: z okna na iOS nie da się od razu
  // otworzyć edycji, bo system kończy jeszcze zamykanie pierwszego.
  const [menu, setMenu] = useState<string | null>(null);
  const [usuwany, setUsuwany] = useState<Wybrany | null>(null);
  const [usuniety, setUsuniety] = useState<string | null>(null);

  if (!postep) return <LoadState isError={isError} onRetry={() => refetch()} />;

  const { cele } = policz(postep, dzis);
  const karta = { backgroundColor: color.surface, borderRadius: space.l, padding: space.m };
  const edytuj = (id: string) => {
    setMenu(null);
    router.push({ pathname: '/goal/[id]/edit', params: { id } });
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
          <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
            {S.TAB_GOALS}
          </Text>
          <Button
            variant="text"
            color={color.text}
            title={`+ ${S.ACTION_ADD_GOAL}`}
            onPress={() => router.push('/goal/new')}
          />
        </View>

        {nieaktualneOd && <StaleBanner od={nieaktualneOd} onRetry={() => refetch()} />}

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
          <View style={[karta, { gap: space.xs }]}>
            {cele.map((c) => {
              const otwarte = menu === c.goal_id;
              const godz = przypomnienie(c.reminder_time);
              return (
                <View key={c.goal_id}>
                  <View
                    style={{ flexDirection: 'row', alignItems: 'center', minHeight: size.goalRow }}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityHint={S.GOAL_DETAILS}
                      onPress={() =>
                        router.push({ pathname: '/goal/[id]', params: { id: c.goal_id } })
                      }
                      style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: space.s,
                        paddingVertical: space.xs,
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[text.label, { color: color.text }]}>{c.name}</Text>
                        <Text style={[text.caption, { color: color.textSecondary }]}>
                          {`${godz ? S.REMINDER_AT(godz) : S.REMINDER_NONE} · ${S.GOAL_SINCE(data(c.created_on))}`}
                        </Text>
                      </View>
                      <Text style={[text.label, { color: color.text }]}>{pkt(c.wskaznik)}</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={S.GOAL_MENU(c.name)}
                      accessibilityState={{ expanded: otwarte }}
                      onPress={() => setMenu(otwarte ? null : c.goal_id)}
                      style={{
                        width: size.minTouch,
                        height: size.minTouch,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={[text.h2, { color: color.text }]}>{otwarte ? '×' : '⋯'}</Text>
                    </Pressable>
                  </View>
                  {otwarte && (
                    <View
                      style={{
                        borderTopWidth: 1,
                        borderColor: color.border,
                        paddingVertical: space.xs,
                      }}
                    >
                      <Akcja
                        tytul={S.EDIT_GOAL_TITLE}
                        kolor={color.text}
                        onPress={() => edytuj(c.goal_id)}
                      />
                      <Akcja
                        tytul={S.ACTION_CHANGE_REMINDER}
                        kolor={color.text}
                        onPress={() => edytuj(c.goal_id)}
                      />
                      <Akcja
                        tytul={S.ACTION_GOAL_STATS}
                        kolor={color.text}
                        onPress={() => {
                          setMenu(null);
                          router.navigate({ pathname: '/stats', params: { goal: c.goal_id } });
                        }}
                      />
                      <Akcja
                        tytul={S.ACTION_DELETE_GOAL}
                        kolor={color.error}
                        onPress={() => setUsuwany({ goalId: c.goal_id, name: c.name })}
                      />
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {usuniety && <Toast title={S.DELETED(usuniety)} onClose={() => setUsuniety(null)} />}

      {usuwany && (
        <DeleteGoalSheet
          cel={usuwany}
          dzis={dzis}
          onCancel={() => setUsuwany(null)}
          onDeleted={() => {
            setUsuniety(usuwany.name);
            setUsuwany(null);
            setMenu(null);
          }}
        />
      )}
    </SafeAreaView>
  );
}

/** Pozycja menu celu: tekst do lewej, pole dotyku 48 px (NF03). */
function Akcja({ tytul, kolor, onPress }: { tytul: string; kolor: string; onPress: () => void }) {
  const { text, space, size } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: size.minTouch,
        justifyContent: 'center',
        paddingHorizontal: space.s,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={[text.label, { color: kolor }]}>{tytul}</Text>
    </Pressable>
  );
}
