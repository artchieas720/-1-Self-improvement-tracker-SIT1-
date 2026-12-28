import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Image,
  type ImageSourcePropType,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dodajDni } from '@/domain/doba';
import { miniSeria } from '@/domain/miniseria';
import { policz } from '@/domain/postep';
import { usePostep, useWpisyOkresu } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { DeleteGoalSheet } from '@/ui/components/DeleteGoal';
import { IconButton } from '@/ui/components/IconButton';
import { LoadState } from '@/ui/components/LoadState';
import { Sparkline } from '@/ui/components/Sparkline';
import { StaleBanner } from '@/ui/components/StaleBanner';
import { useMiejsceNaPasek } from '@/ui/components/TabBar';
import { Toast } from '@/ui/components/Toast';
import { liczba, przypomnienie, skrot } from '@/ui/format';
import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Wybrany = { goalId: string; name: string };
type MeasureInWindow = (cb: (x: number, y: number, w: number, h: number) => void) => void;
type Menu = { id: string; x: number; y: number; w: number; h: number };

const DNI = 14; // okno mini-wykresu
const MENU_SZER = 252;
const MENU_WYS = 250; // przybliżona wysokość menu, do wyboru strony karty

/** Zakładka Cele (ICK 11, F08): wszystkie cele ze wskaźnikiem i godziną, menu akcji przy celu. */
export default function CeleScreen() {
  const { color, text, space, size } = useTheme();
  const miejsceNaPasek = useMiejsceNaPasek();
  const { dzis, postep, isError, nieaktualneOd, refetch } = usePostep();
  // Menu to przezroczysty Modal z kartą celu nad zasłoną. Na iOS akcję po zamknięciu menu
  // uruchamiamy w onDismiss, bo system kończy jeszcze zamykanie i nie otworzy od razu następnego okna.
  const [menu, setMenu] = useState<Menu | null>(null);
  const [usuwany, setUsuwany] = useState<Wybrany | null>(null);
  const [usuniety, setUsuniety] = useState<string | null>(null);
  const karty = useRef<Record<string, { measureInWindow: MeasureInWindow } | null>>({});
  const poZamknieciu = useRef<(() => void) | null>(null);
  const okno = useWindowDimensions();
  const wpisy = useWpisyOkresu(dodajDni(dzis, -(DNI - 1)), dzis, dzis, !!postep);

  if (!postep) return <LoadState isError={isError} onRetry={() => refetch()} />;

  const { cele } = policz(postep, dzis);
  const karta = { backgroundColor: color.surface, borderRadius: space.l, padding: space.m };
  const seriaCelu = (c: (typeof cele)[number]) =>
    miniSeria(
      c.done_count,
      c.missed_count,
      c.today_done,
      (wpisy.data ?? []).filter((w) => w.goal_id === c.goal_id),
      dzis,
      DNI,
    );
  const zamknijMenu = (akcja?: () => void) => {
    setMenu(null);
    if (!akcja) return;
    if (Platform.OS === 'ios') poZamknieciu.current = akcja;
    else akcja();
  };
  const otworz = (id: string) =>
    karty.current[id]?.measureInWindow((x, y, w, h) => setMenu({ id, x, y, w, h }));
  const edytuj = (id: string) =>
    zamknijMenu(() => router.push({ pathname: '/goal/[id]/edit', params: { id } }));
  const wybrany = menu ? cele.find((c) => c.goal_id === menu.id) : undefined;
  // pod kartą, a gdy brakuje miejsca – nad nią
  const nadKarta = !!menu && menu.y + menu.h + 8 + MENU_WYS > okno.height;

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
            {cele.map((c) => (
              <View
                key={c.goal_id}
                ref={(r) => {
                  karty.current[c.goal_id] = r;
                }}
                collapsable={false}
                style={[karta, { flexDirection: 'row', alignItems: 'center' }]}
              >
                <WierszCelu
                  c={c}
                  seria={seriaCelu(c)}
                  otwarte={menu?.id === c.goal_id}
                  onMenu={() => otworz(c.goal_id)}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        transparent
        visible={!!menu}
        animationType="none"
        onRequestClose={() => zamknijMenu()}
        onDismiss={() => {
          const akcja = poZamknieciu.current;
          poZamknieciu.current = null;
          akcja?.();
        }}
      >
        {menu && wybrany && (
          <View accessibilityViewIsModal style={{ flex: 1 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={S.ACTION_CLOSE}
              onPress={() => zamknijMenu()}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(238,238,239,0.75)',
              }}
            />
            <View
              pointerEvents="none"
              style={[
                karta,
                {
                  position: 'absolute',
                  left: menu.x,
                  top: menu.y,
                  width: menu.w,
                  height: menu.h,
                  flexDirection: 'row',
                  alignItems: 'center',
                },
              ]}
            >
              <WierszCelu c={wybrany} seria={seriaCelu(wybrany)} otwarte onMenu={() => {}} />
            </View>
            <View
              accessibilityRole="menu"
              style={{
                position: 'absolute',
                left: menu.x,
                width: MENU_SZER,
                ...(nadKarta ? { bottom: okno.height - menu.y + 8 } : { top: menu.y + menu.h + 8 }),
                backgroundColor: color.surface,
                borderRadius: 22,
                paddingVertical: space.xs,
                boxShadow: '0px 12px 30px rgba(20,20,41,0.16)',
              }}
            >
              <AkcjaMenu
                tytul={S.EDIT_GOAL_TITLE}
                ikona={IKONY.edytuj}
                kolor={color.text}
                onPress={() => edytuj(wybrany.goal_id)}
              />
              <AkcjaMenu
                tytul={S.ACTION_CHANGE_REMINDER}
                ikona={IKONY.zmienPrzypomnienie}
                kolor={color.text}
                onPress={() => edytuj(wybrany.goal_id)}
              />
              <AkcjaMenu
                tytul={S.ACTION_GOAL_STATS}
                ikona={IKONY.statystykiCelu}
                kolor={color.text}
                onPress={() =>
                  zamknijMenu(() =>
                    router.navigate({ pathname: '/stats', params: { goal: wybrany.goal_id } }),
                  )
                }
              />
              <View
                style={{ height: 1, backgroundColor: color.border, marginHorizontal: space.m }}
              />
              <AkcjaMenu
                tytul={S.ACTION_DELETE_GOAL}
                ikona={IKONY.usun}
                kolor={color.error}
                onPress={() =>
                  zamknijMenu(() => setUsuwany({ goalId: wybrany.goal_id, name: wybrany.name }))
                }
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
          </View>
        )}
      </Modal>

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
          }}
        />
      )}
    </SafeAreaView>
  );
}

/** Pozycja menu celu: tekst do lewej, ikona 20 px do prawej, pole dotyku 48 px (NF03). */
function AkcjaMenu(p: {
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
      <Text style={[text.body, { color: p.kolor, fontSize: 17, fontWeight: '400' }]}>
        {p.tytul}
      </Text>
      <Image
        source={p.ikona}
        tintColor={p.kolor}
        style={{ width: 20, height: 20 }}
        accessibilityElementsHidden
      />
    </Pressable>
  );
}

/** Treść karty celu: inicjały, nazwa (do 2 linii), mini-wykres, punkty i przycisk menu. */
function WierszCelu({
  c,
  seria,
  otwarte,
  onMenu,
}: {
  c: { goal_id: string; name: string; reminder_time: string | null; wskaznik: number };
  seria: readonly number[];
  otwarte: boolean;
  onMenu: () => void;
}) {
  const { color, text, space, size } = useTheme();
  const godz = przypomnienie(c.reminder_time);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityHint={S.GOAL_DETAILS}
        onPress={() => router.push({ pathname: '/goal/[id]', params: { id: c.goal_id } })}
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
          <Text style={[text.label, { fontSize: 15, color: color.inicjaly }]}>{skrot(c.name)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={2} style={[text.label, { color: color.text }]}>
            {c.name}
          </Text>
          <Text style={[text.caption, { color: color.textSecondary }]}>
            {`${S.DAILY}${godz ? ` · ${godz}` : ''}`}
          </Text>
        </View>
        <Sparkline seria={seria} kolor={color.kolory} />
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[text.label, { color: color.text }]}>{liczba(c.wskaznik)}</Text>
          <Text style={[text.caption, { color: color.textSecondary }]}>pkt</Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={S.GOAL_MENU(c.name)}
        accessibilityState={{ expanded: otwarte }}
        onPress={onMenu}
        style={{
          width: size.minTouch,
          height: size.minTouch,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image source={IKONY.wiecej} tintColor={color.text} style={{ width: 20, height: 20 }} />
      </Pressable>
    </>
  );
}
