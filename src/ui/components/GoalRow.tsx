import { Image, Pressable, Text, View } from 'react-native';

import { pkt, przypomnienie, skrot, zmianaPkt } from '@/ui/format';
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
  const status = p.saving ? S.STATUS_SAVING : p.done ? S.STATUS_DONE_TODAY : S.STATUS_TODO_TODAY;
  const godz = przypomnienie(p.reminder);
  const haczyk = require('../../../assets/icons/check.png');
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.s,
        minHeight: size.goalRow,
        paddingVertical: space.s,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityHint={S.GOAL_DETAILS}
        onPress={p.onOpen}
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
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: color.inicjalyBg,
          }}
        >
          <Text maxFontSizeMultiplier={1.2} style={[text.caption, { color: color.inicjaly }]}>
            {skrot(p.name)}
          </Text>
          {p.done && (
            <View
              style={{
                position: 'absolute',
                left: 28,
                top: 28,
                width: 18,
                height: 18,
                borderRadius: 9,
                borderWidth: 2,
                borderColor: color.surface,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: color.odznaka,
              }}
            >
              <Image source={haczyk} style={{ width: 10, height: 10 }} />
            </View>
          )}
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[text.label, { color: color.text }]}>{p.name}</Text>
          <Text style={[text.caption, { color: color.textSecondary }]}>{status}</Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text style={[text.label, { color: color.text }]}>{pkt(p.wskaznik)}</Text>
          <Text
            accessibilityLabel={!p.done && godz ? S.REMINDER_AT(godz) : undefined}
            style={[text.caption, { color: p.done ? color.success : color.textSecondary }]}
          >
            {p.done ? zmianaPkt(p.zmianaDzis) : godz ? S.REMINDER_SHORT(godz) : S.DUE_TODAY}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${p.done ? S.ACTION_UNDO_TODAY : S.ACTION_COMPLETE_TODAY}: ${p.name}`}
        accessibilityState={{ disabled: p.saving, busy: p.saving }}
        disabled={p.saving}
        onPress={p.done ? p.onUndo : p.onComplete}
        style={({ pressed }) => ({
          width: size.minTouch,
          height: size.minTouch,
          marginRight: -space.xs, // pole dotyku wychodzi na margines karty, koło stoi jak w Figmie
          alignItems: 'center',
          justifyContent: 'center',
          opacity: p.saving || pressed ? 0.6 : 1,
        })}
      >
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: p.done ? color.primary : color.textSecondary,
            backgroundColor: p.done ? color.primary : color.surface,
          }}
        >
          {p.done && <Image source={haczyk} style={{ width: 16, height: 16 }} />}
        </View>
      </Pressable>
    </View>
  );
}
