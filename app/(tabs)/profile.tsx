import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '@/data/supabase';
import { isNetworkError } from '@/logic/authErrors';
import { usePrzypomnienia } from '@/logic/PrzypomnieniaContext';
import { useSession } from '@/logic/SessionContext';
import { useUsunKonto } from '@/logic/useKonto';
import { Button } from '@/ui/components/Button';
import { Sheet } from '@/ui/components/Sheet';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

/** Profil (ICK 15; F02, F04): e-mail, zgoda na powiadomienia, wylogowanie i usunięcie konta. */
export default function ProfilScreen() {
  const { color, text, space, size } = useTheme();
  const { session } = useSession();
  const { zgoda, poprosOZgode, otworzUstawienia } = usePrzypomnienia();
  const [usuwanie, setUsuwanie] = useState(false);
  const karta = {
    backgroundColor: color.surface,
    borderRadius: space.l,
    padding: space.m,
    gap: space.s,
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
          {S.TAB_PROFILE}
        </Text>

        <View style={karta}>
          <Text style={[text.caption, { color: color.textSecondary }]}>{S.PROFILE_EMAIL}</Text>
          <Text style={[text.body, { color: color.text }]}>{session?.user.email}</Text>
          <Button
            variant="text"
            color={color.error}
            title={S.ACTION_LOGOUT}
            onPress={() => supabase.auth.signOut()}
          />
        </View>

        {zgoda && (
          <View style={karta}>
            <Text style={[text.caption, { color: color.textSecondary }]}>
              {S.PROFILE_NOTIFICATIONS}
            </Text>
            <Text style={[text.body, { color: color.text }]}>
              {zgoda === 'jest' ? `✓ ${S.NOTIFICATIONS_ON}` : `✕ ${S.NOTIFICATIONS_OFF}`}
            </Text>
            {zgoda === 'mozna_zapytac' && (
              <Button
                variant="text"
                title={S.ACTION_ENABLE_NOTIFICATIONS}
                onPress={() => void poprosOZgode()}
              />
            )}
            {zgoda === 'brak' && (
              <Button variant="text" title={S.ACTION_OPEN_SETTINGS} onPress={otworzUstawienia} />
            )}
          </View>
        )}

        <View style={karta}>
          <Button variant="text" title={S.HELP_TITLE} onPress={() => router.push('/help')} />
        </View>

        <View style={karta}>
          <Text style={[text.caption, { color: color.textSecondary }]}>
            {S.DELETE_ACCOUNT_HINT}
          </Text>
          <Button
            variant="text"
            color={color.error}
            title={S.DELETE_ACCOUNT}
            onPress={() => setUsuwanie(true)}
          />
        </View>
      </ScrollView>

      {usuwanie && <DeleteAccountSheet onClose={() => setUsuwanie(false)} />}
    </SafeAreaView>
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
