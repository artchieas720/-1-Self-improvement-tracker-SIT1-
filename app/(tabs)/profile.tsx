import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '@/data/supabase';
import { useSession } from '@/logic/SessionContext';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';
import { Button } from '@/ui/components/Button';

export default function ProfilScreen() {
  const { color, text, space, size } = useTheme();
  const { session } = useSession();
  return (
    <SafeAreaView style={{ flex: 1, paddingHorizontal: size.screenMargin, gap: space.l }}>
      <Text accessibilityRole="header" style={[text.h1, { color: color.text }]}>
        {S.TAB_PROFILE}
      </Text>
      <View
        style={{
          backgroundColor: color.surface,
          borderRadius: space.l,
          padding: space.m,
          gap: space.s,
        }}
      >
        <Text style={[text.caption, { color: color.textSecondary }]}>{S.PROFILE_EMAIL}</Text>
        <Text style={[text.body, { color: color.text }]}>{session?.user.email}</Text>
        <Button
          variant="text"
          color={color.error}
          title={S.ACTION_LOGOUT}
          onPress={() => supabase.auth.signOut()}
        />
      </View>
    </SafeAreaView>
  );
}
