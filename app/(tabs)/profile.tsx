import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Image, type ImageSourcePropType, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '@/data/supabase';
import { policz } from '@/domain/postep';
import { isNetworkError } from '@/logic/authErrors';
import { usePrzypomnienia } from '@/logic/PrzypomnieniaContext';
import { useSession } from '@/logic/SessionContext';
import { usePostep } from '@/logic/usePostep';
import { useUsunKonto } from '@/logic/useKonto';
import { Button } from '@/ui/components/Button';
import { Glass } from '@/ui/components/Glass';
import { Przelacznik } from '@/ui/components/Przelacznik';
import { Sheet } from '@/ui/components/Sheet';
import { useMiejsceNaPasek } from '@/ui/components/TabBar';
import { odmiana, skrot } from '@/ui/format';
import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

/** Profil (ICK 15; F02, F04): e-mail, zgoda na powiadomienia, wylogowanie i usunięcie konta. */
export default function ProfilScreen() {
  const { color, text, space, size } = useTheme();
  const miejsceNaPasek = useMiejsceNaPasek();
  const { session } = useSession();
  const { zgoda, poprosOZgode, otworzUstawienia } = usePrzypomnienia();
  const { dzis, postep } = usePostep();
  const [usuwanie, setUsuwanie] = useState(false);
  const karta = {
    backgroundColor: color.surface,
    borderRadius: space.l,
    overflow: 'hidden',
  } as const;
  const email = session?.user.email ?? '';
  const wynik = postep ? policz(postep, dzis) : null;
  const zalozone = session?.user.created_at ? new Date(session.user.created_at) : null;
  const kafle = [
    [
      wynik ? String(wynik.cele.length) : '–',
      wynik ? odmiana(wynik.cele.length, S.FORMS_GOALS) : S.FORMS_GOALS[1],
    ],
    [
      zalozone ? `${zalozone.getDate()} ${S.MONTHS_SHORT[zalozone.getMonth()]}` : '–',
      S.PROFILE_SINCE,
    ],
    [wynik ? `${wynik.kolory}%` : '–', S.PROFILE_COLORS],
  ] as const;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: size.screenMargin,
          paddingBottom: miejsceNaPasek,
          gap: space.l,
        }}
      >
        <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
          {S.TAB_PROFILE}
        </Text>

        <Glass
          style={{ borderRadius: space.l, padding: space.m, alignItems: 'center', gap: space.m }}
        >
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: color.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={[text.h2, { color: color.onPrimary }]}>{skrot(email)}</Text>
          </View>
          <Text style={[text.h2, { color: color.text }]}>{email}</Text>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            {kafle.map(([wartosc, podpis]) => (
              <View
                key={podpis}
                style={{
                  flex: 1,
                  backgroundColor: 'rgba(255,255,255,0.45)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.6)',
                  borderRadius: 16,
                  padding: space.s,
                  alignItems: 'center',
                }}
              >
                <Text style={[text.label, { color: color.text }]}>{wartosc}</Text>
                <Text style={[text.caption, { color: color.textOnBg }]}>{podpis}</Text>
              </View>
            ))}
          </View>
        </Glass>

        {zgoda && (
          <View style={karta}>
            <Wiersz
              ikona={IKONY.dzwonek}
              tekst={S.CHANNEL_REMINDERS}
              podpis={zgoda === 'jest' ? S.NOTIFICATIONS_ON : S.NOTIFICATIONS_OFF}
              prawo={
                <Przelacznik
                  opis={S.CHANNEL_REMINDERS}
                  value={zgoda === 'jest'}
                  onValueChange={() =>
                    zgoda === 'mozna_zapytac' ? void poprosOZgode() : otworzUstawienia()
                  }
                />
              }
            />
          </View>
        )}

        <View style={karta}>
          <Wiersz
            ikona={IKONY.info}
            tekst={S.HELP_TITLE}
            dalej
            onPress={() => router.push('/help')}
          />
        </View>

        <View style={{ gap: space.s }}>
          <View style={karta}>
            <Wiersz
              ikona={IKONY.wyloguj}
              tekst={S.ACTION_LOGOUT}
              kolor={color.error}
              tloIkony="#FBE3E7"
              onPress={() => supabase.auth.signOut()}
            />
            <View style={{ height: 1, backgroundColor: color.border, marginLeft: 60 }} />
            <Wiersz
              ikona={IKONY.usun}
              tekst={S.DELETE_ACCOUNT}
              kolor={color.error}
              tloIkony="#FBE3E7"
              onPress={() => setUsuwanie(true)}
            />
          </View>
          <Text style={[text.caption, { color: color.textOnBg, paddingHorizontal: space.s }]}>
            {S.DELETE_ACCOUNT_HINT}
          </Text>
        </View>
      </ScrollView>

      {usuwanie && <DeleteAccountSheet onClose={() => setUsuwanie(false)} />}
    </SafeAreaView>
  );
}

/** Wiersz listy w białej karcie (Figma 15): 32 px koło z ikoną, etykieta, podpis, strzałka lub element po prawej. */
function Wiersz({
  ikona,
  tekst,
  podpis,
  kolor,
  tloIkony = '#F1F1F4',
  dalej = false,
  prawo,
  onPress,
}: {
  ikona: ImageSourcePropType;
  tekst: string;
  podpis?: string;
  kolor?: string;
  tloIkony?: string;
  dalej?: boolean;
  prawo?: ReactNode;
  onPress?: () => void;
}) {
  const { color, text, space } = useTheme();
  const barwa = kolor ?? color.text;
  const tresc = (
    <>
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: tloIkony,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image source={ikona} tintColor={barwa} style={{ width: 18, height: 18 }} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[text.body, { color: barwa }]}>{tekst}</Text>
        {podpis && <Text style={[text.caption, { color: color.textSecondary }]}>{podpis}</Text>}
      </View>
      {prawo}
      {dalej && (
        <Image source={IKONY.dalej} tintColor={color.text} style={{ width: 20, height: 20 }} />
      )}
    </>
  );
  const styl = {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    paddingHorizontal: space.m,
  } as const;
  if (!onPress) return <View style={styl}>{tresc}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styl, { opacity: pressed ? 0.7 : 1 }]}
    >
      {tresc}
    </Pressable>
  );
}

/**
 * Potwierdzenie usunięcia konta (F04). Po błędzie albo 10 s bez odpowiedzi konto zostaje, a przycisk
 * zmienia się w „Spróbuj ponownie”. Po sukcesie sesja znika i aplikacja pokazuje ekran powitalny.
 */
function DeleteAccountSheet({ onClose }: { onClose: () => void }) {
  const { color, text, space } = useTheme();
  const usun = useUsunKonto();
  const zamknij = () => !usun.isPending && onClose();
  return (
    <Sheet title={S.DELETE_ACCOUNT_TITLE} onClose={zamknij}>
      <Text style={[text.body, { color: color.text, textAlign: 'center' }]}>
        {S.DELETE_ACCOUNT_BODY}
      </Text>
      {usun.isError && (
        <View accessibilityRole="alert" style={{ gap: space.xs }}>
          <Text style={[text.label, { color: color.error, textAlign: 'center' }]}>
            {`⚠ ${isNetworkError(usun.error) ? S.ERROR_ACCOUNT_NOT_DELETED_NETWORK : S.ERROR_ACCOUNT_NOT_DELETED}`}
          </Text>
          <Text style={[text.caption, { color: color.textSecondary, textAlign: 'center' }]}>
            {S.ACCOUNT_NOT_DELETED_BODY}
          </Text>
        </View>
      )}
      <Button
        title={usun.isError ? S.ACTION_RETRY : S.DELETE_ACCOUNT}
        loading={usun.isPending}
        loadingTitle={S.ACTION_DELETE_ACCOUNT_LOADING}
        onPress={() => usun.mutate()}
      />
      <Button
        variant="text"
        color={color.text}
        title={S.ACTION_KEEP}
        disabled={usun.isPending}
        onPress={onClose}
      />
    </Sheet>
  );
}
