import { Text, View } from 'react-native';

import { Button } from '@/ui/components/Button';
import { godzina } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

/** I04 kryt. 1: odświeżenie się nie udało, więc widać dane z ostatniego udanego odczytu. */
export function StaleBanner({ od, onRetry }: { od: Date; onRetry: () => void }) {
  const { color, text, space } = useTheme();
  return (
    <View style={{ backgroundColor: color.surface, borderRadius: space.l, padding: space.m }}>
      <Text style={[text.body, { color: color.error }]}>{`⚠ ${S.STALE(godzina(od))}`}</Text>
      <Button variant="text" title={S.ACTION_RETRY} onPress={onRetry} />
    </View>
  );
}
