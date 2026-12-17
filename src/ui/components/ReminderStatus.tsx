import { Text, View } from 'react-native';

import { usePrzypomnienia } from '@/logic/PrzypomnieniaContext';
import { Button } from '@/ui/components/Button';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

/**
 * Stan przypomnienia przy celu z godziną (ICK 09, 10c): brak zgody z przyciskiem do zgody albo
 * ustawień telefonu, a po nieudanym planowaniu – ponowienie. Tylko na białej karcie (kolor błędu).
 */
export function ReminderStatus({ goalId }: { goalId?: string }) {
  const { color, text, space } = useTheme();
  const { zgoda, nieudane, poprosOZgode, otworzUstawienia, ponow } = usePrzypomnienia();

  if (zgoda === 'mozna_zapytac' || zgoda === 'brak') {
    return (
      <View accessibilityRole="alert" style={{ gap: space.xs }}>
        <Text
          style={[text.caption, { color: color.error }]}
        >{`⚠ ${S.REMINDER_NO_PERMISSION}`}</Text>
        {zgoda === 'brak' ? (
          <Button variant="text" title={S.ACTION_OPEN_SETTINGS} onPress={otworzUstawienia} />
        ) : (
          <Button
            variant="text"
            title={S.ACTION_ENABLE_NOTIFICATIONS}
            onPress={() => void poprosOZgode()}
          />
        )}
      </View>
    );
  }
  if (goalId && nieudane.includes(goalId)) {
    return (
      <View accessibilityRole="alert" style={{ gap: space.xs }}>
        <Text style={[text.caption, { color: color.error }]}>{`⚠ ${S.REMINDER_NOT_SET}`}</Text>
        <Button variant="text" title={S.ACTION_RETRY} onPress={ponow} />
      </View>
    );
  }
  return null;
}

/** Start: planowanie zawiodło mimo ponowień (F20). Następna próba przy starcie albo teraz. */
export function ReminderErrorBanner() {
  const { color, text, space } = useTheme();
  const { nieudane, ponow } = usePrzypomnienia();
  if (nieudane.length === 0) return null;
  return (
    <View style={{ backgroundColor: color.surface, borderRadius: space.l, padding: space.m }}>
      <Text accessibilityRole="alert" style={[text.body, { color: color.error }]}>
        {`⚠ ${S.REMINDERS_NOT_SET}`}
      </Text>
      <Button variant="text" title={S.ACTION_RETRY} onPress={ponow} />
    </View>
  );
}
