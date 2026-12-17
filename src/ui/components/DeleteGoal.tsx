import { Text, View } from 'react-native';

import type { Doba } from '@/domain/doba';
import { isNetworkError } from '@/logic/authErrors';
import { useUsunCel } from '@/logic/usePostep';
import { Button } from '@/ui/components/Button';
import { Sheet } from '@/ui/components/Sheet';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Props = {
  cel: { goalId: string; name: string };
  dzis: Doba;
  onCancel: () => void;
  onDeleted: () => void;
};

/**
 * Potwierdzenie usunięcia celu (F08 kryt. 1 i 3). „Zostaw” niczego nie zmienia. Po błędzie
 * cel zostaje, a przycisk zmienia się w „Spróbuj ponownie”.
 */
export function DeleteGoalSheet({ cel, dzis, onCancel, onDeleted }: Props) {
  const { color, text, space } = useTheme();
  const usun = useUsunCel();
  return (
    <Sheet title={S.DELETE_GOAL_TITLE} onClose={onCancel}>
      <Text style={[text.body, { color: color.text, textAlign: 'center' }]}>
        {S.DELETE_GOAL_BODY(cel.name)}
      </Text>
      {usun.isError && (
        <View accessibilityRole="alert" style={{ gap: space.xs }}>
          <Text style={[text.label, { color: color.error, textAlign: 'center' }]}>
            {`⚠ ${isNetworkError(usun.error) ? S.ERROR_NOT_DELETED_NETWORK : S.ERROR_NOT_DELETED}`}
          </Text>
          <Text style={[text.caption, { color: color.textSecondary, textAlign: 'center' }]}>
            {S.NOT_DELETED_BODY}
          </Text>
        </View>
      )}
      <Button
        title={usun.isError ? S.ACTION_RETRY : S.ACTION_DELETE_GOAL}
        loading={usun.isPending}
        loadingTitle={S.ACTION_DELETE_LOADING}
        onPress={() => usun.mutate({ ...cel, dzis }, { onSuccess: onDeleted })}
      />
      <Button
        variant="text"
        color={color.text}
        title={S.ACTION_KEEP}
        disabled={usun.isPending}
        onPress={onCancel}
      />
    </Sheet>
  );
}
