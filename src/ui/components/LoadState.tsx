import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/ui/components/Button';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Props = { isError: boolean; onRetry: () => void; errorText?: string };

/** Ekran przed pierwszymi danymi: wskaźnik ładowania, a po błędzie komunikat i ponowienie (I04). */
export function LoadState({ isError, onRetry, errorText = S.ERROR_LOAD }: Props) {
  const { color, text, space, size } = useTheme();
  return (
    <SafeAreaView
      style={{ flex: 1, justifyContent: 'center', paddingHorizontal: size.screenMargin }}
    >
      {isError ? (
        <View
          style={{
            backgroundColor: color.surface,
            borderRadius: space.l,
            padding: space.m,
            gap: space.s,
          }}
        >
          <Text accessibilityRole="alert" style={[text.body, { color: color.error }]}>
            {`⚠ ${errorText}`}
          </Text>
          <Button title={S.ACTION_RETRY} onPress={onRetry} />
        </View>
      ) : (
        <ActivityIndicator color={color.text} />
      )}
    </SafeAreaView>
  );
}
