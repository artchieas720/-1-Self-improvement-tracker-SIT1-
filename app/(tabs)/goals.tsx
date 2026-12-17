import { router } from 'expo-router';
import { useState } from 'react';
import { Image, type ImageSourcePropType, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { policz } from '@/domain/postep';
import { usePostep } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { DeleteGoalSheet } from '@/ui/components/DeleteGoal';
import { IconButton } from '@/ui/components/IconButton';
import { LoadState } from '@/ui/components/LoadState';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { useMiejsceNaPasek } from '@/ui/components/TabBar';
import { Toast } from '@/ui/components/Toast';
import { liczba, przypomnienie, skrot } from '@/ui/format';
import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Wybrany = { goalId: string; name: string };

/** Zakładka Cele (ICK 11, F08): wszystkie cele ze wskaźnikiem i godziną, menu akcji przy celu. */
export default function CeleScreen() {
  const { color, text, space, size } = useTheme();
  const miejsceNaPasek = useMiejsceNaPasek();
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
          paddingBottom: miejsceNaPasek + 2 * space.xxl, // miejsce na komunikat pod ostatnim wierszem
          gap: space.l,
        }}
      >
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
            {S.TAB_GOALS}
          </Text>
          <IconButton
            ikona={IKONY.plus}
            opis={S.ACTION_ADD_GOAL}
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
          <View style={{ gap: space.s }}>
            {cele.map((c) => {
              const otwarte = menu === c.goal_id;
              const godz = przypomnienie(c.reminder_time);
              return (
                <View key={c.goal_id} style={{ gap: space.s }}>
                  <View style={[karta, { flexDirection: 'row', alignItems: 'center' }]}>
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
                        minHeight: size.minTouch,
                      }}
                    >
                      <View
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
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
                      <View style={{ flex: 1 }}>
                        <Text numberOfLines={2} style={[text.label, { color: color.text }]}>
                          {c.name}
                        </Text>
                        <Text style={[text.caption, { color: color.textSecondary }]}>
                          {`${S.DAILY}${godz ? ` · ${godz}` : ''}`}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={[text.label, { color: color.text }]}>
                          {liczba(c.wskaznik)}
                        </Text>
                        <Text style={[text.caption, { color: color.textSecondary }]}>pkt</Text>
                      </View>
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
                      <Image
                        source={IKONY.wiecej}
                        tintColor={color.text}
                        style={{ width: 20, height: 20 }}
                      />
                    </Pressable>
                  </View>
                  {otwarte && (
                    <View
                      style={{
                        backgroundColor: color.surface,
                        borderRadius: 20,
                        paddingVertical: space.xs,
                        boxShadow: '0px 12px 30px rgba(20,20,41,0.12)',
                      }}
                    >
                      <Akcja
                        tytul={S.EDIT_GOAL_TITLE}
                        ikona={IKONY.edytuj}
                        kolor={color.text}
                        onPress={() => edytuj(c.goal_id)}
                      />
                      <Akcja
                        tytul={S.ACTION_CHANGE_REMINDER}
                        ikona={IKONY.zmienPrzypomnienie}
                        kolor={color.text}
                        onPress={() => edytuj(c.goal_id)}
                      />
                      <Akcja
                        tytul={S.ACTION_GOAL_STATS}
                        ikona={IKONY.statystykiCelu}
                        kolor={color.text}
                        onPress={() => {
                          setMenu(null);
                          router.navigate({ pathname: '/stats', params: { goal: c.goal_id } });
                        }}
                      />
                      <View
                        style={{
                          height: 1,
                          backgroundColor: color.border,
                          marginHorizontal: space.m,
                        }}
                      />
                      <Akcja
                        tytul={S.ACTION_DELETE_GOAL}
                        ikona={IKONY.usun}
                        kolor={color.error}
                        onPress={() => setUsuwany({ goalId: c.goal_id, name: c.name })}
                      />
                      <Text
                        style={[
                          text.caption,
                          {
                            color: color.textSecondary,
                            paddingHorizontal: space.m,
                            paddingBottom: space.s,
                          },
                        ]}
                      >
                        {S.GOAL_DELETE_NOTE}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {usuniety && (
        <Toast
          title={S.DELETED(usuniety)}
          onClose={() => setUsuniety(null)}
          bottom={miejsceNaPasek}
        />
      )}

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

/** Pozycja menu celu: tekst do lewej, ikona 20 px do prawej, pole dotyku 48 px (NF03). */
function Akcja(p: {
  tytul: string;
  ikona: ImageSourcePropType;
  kolor: string;
  onPress: () => void;
}) {
  const { text, space, size } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={p.onPress}
      style={({ pressed }) => ({
        minHeight: size.minTouch,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: space.m,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={[text.label, { color: p.kolor }]}>{p.tytul}</Text>
      <Image
        source={p.ikona}
        tintColor={p.kolor}
        style={{ width: 20, height: 20 }}
        accessibilityElementsHidden
      />
    </Pressable>
  );
}
