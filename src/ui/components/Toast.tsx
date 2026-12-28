import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, Text, View } from 'react-native';

import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

type Props = {
  title: string;
  body?: string;
  error?: boolean;
  action?: { title: string; onPress: () => void };
  onClose: () => void;
  /** Odstęp od dołu ekranu; w zakładkach – nad pływającym paskiem. */
  bottom?: number;
};

const CZAS_MS = 6000;

/** Komunikat nad paskiem zakładek (ICK 07b, 07c). Potwierdzenie znika samo, błąd czeka na reakcję. */
export function Toast({ title, body, error = false, action, onClose, bottom }: Props) {
  const { color, text, space, size } = useTheme();

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility([title, body].filter(Boolean).join('. '));
    if (error) return;
    const timer = setTimeout(onClose, CZAS_MS);
    return () => clearTimeout(timer);
    // onClose to nowa funkcja przy każdym renderze; czas liczymy od pokazania komunikatu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, body, error]);

  const fg = error ? color.text : color.onPrimary;
  const przycisk = {
    minHeight: size.minTouch,
    minWidth: size.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  } as const;
  return (
    <View
      style={{
        position: 'absolute',
        left: size.screenMargin,
        right: size.screenMargin,
        bottom: bottom ?? space.m,
        paddingHorizontal: space.m,
        paddingVertical: space.s,
        borderRadius: space.l,
        borderWidth: 1.5,
        borderColor: error ? color.error : color.primary,
        backgroundColor: error ? color.surface : color.primary,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <View style={{ flex: 1 }}>
          <Text style={[error ? text.label : text.caption, { color: error ? color.error : fg }]}>
            {error ? `⚠ ${title}` : title}
          </Text>
          {body && <Text style={[text.caption, { color: color.textSecondary }]}>{body}</Text>}
        </View>
        {!error && action && (
          <Pressable accessibilityRole="button" onPress={action.onPress} style={przycisk}>
            <Text style={[text.label, { color: fg }]}>{action.title}</Text>
          </Pressable>
        )}
        {error && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={S.ACTION_CLOSE}
            onPress={onClose}
            style={przycisk}
          >
            <Text style={[text.label, { color: fg }]}>×</Text>
          </Pressable>
        )}
      </View>
      {error && action && (
        <Pressable accessibilityRole="button" onPress={action.onPress} style={przycisk}>
          <Text style={[text.label, { color: color.link }]}>{action.title}</Text>
        </Pressable>
      )}
    </View>
  );
}
