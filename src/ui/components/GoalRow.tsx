import { Pressable, Text, View } from 'react-native';

import { pkt, zmianaPkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Props = {
  name: string;
  reminder: string | null;
  wskaznik: number;
  zmianaDzis: number;
  done: boolean;
  /** Zapis w toku – przycisk zablokowany (F09 kryt. 2). */
  saving: boolean;
  onOpen: () => void;
  onComplete: () => void;
  onUndo: () => void;
};

/** Wiersz listy „Dzisiaj” (F06 kryt. 2): nazwa, status na dziś, wskaźnik celu i akcja jednym dotknięciem. */
export function GoalRow(p: Props) {
  const { color, text, space, size } = useTheme();
  const status = p.saving
    ? S.STATUS_SAVING
    : p.done
      ? S.STATUS_DONE_TODAY
      : [S.STATUS_TODO_TODAY, p.reminder?.slice(0, 5)].filter(Boolean).join(' · ');
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.s,
        minHeight: size.goalRow,
        paddingVertical: space.xs,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityHint={S.EDIT_GOAL_TITLE}
        onPress={p.onOpen}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.s }}
      >
        <View style={{ flex: 1 }}>
          <Text style={[text.label, { color: color.text }]}>{p.name}</Text>
          <Text style={[text.caption, { color: color.textSecondary }]}>{status}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[text.label, { color: color.text }]}>{pkt(p.wskaznik)}</Text>
          {p.done && (
            <Text style={[text.caption, { color: color.success }]}>{zmianaPkt(p.zmianaDzis)}</Text>
          )}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${p.done ? S.ACTION_UNDO_TODAY : S.ACTION_COMPLETE_TODAY}: ${p.name}`}
        accessibilityState={{ disabled: p.saving, busy: p.saving }}
        disabled={p.saving}
        onPress={p.done ? p.onUndo : p.onComplete}
        style={({ pressed }) => ({
          width: 80,
          height: size.minTouch,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: size.minTouch / 2,
          borderWidth: 1.5,
          borderColor: color.primary,
          backgroundColor: p.done ? color.primary : color.surface,
          opacity: p.saving || pressed ? 0.6 : 1,
        })}
      >
        <Text style={[text.label, { color: p.done ? color.onPrimary : color.text }]}>
          {p.done ? '✓' : S.ACTION_COMPLETE_TODAY}
        </Text>
      </Pressable>
    </View>
  );
}
