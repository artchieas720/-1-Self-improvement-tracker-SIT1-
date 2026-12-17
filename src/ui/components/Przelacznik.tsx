import { Pressable, View } from 'react-native';

import { useTheme } from '@/ui/ThemeContext';

type Props = { value: boolean; onValueChange: (v: boolean) => void; opis: string };

/**
 * Przełącznik z Figmy (zielony tor 52×32). Własny, bo systemowy Switch na iOS 26 w React Native
 * rysuje się przesunięty względem wiersza.
 */
export function Przelacznik({ value, onValueChange, opis }: Props) {
  const { color, size } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={opis}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      style={{ minWidth: size.minTouch, minHeight: size.minTouch, justifyContent: 'center' }}
    >
      <View
        style={{
          width: 52,
          height: 32,
          borderRadius: 16,
          padding: 3,
          backgroundColor: value ? color.success : color.border,
          alignItems: value ? 'flex-end' : 'flex-start',
        }}
      >
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            backgroundColor: color.surface,
            boxShadow: '0px 1px 3px rgba(20,20,41,0.2)',
          }}
        />
      </View>
    </Pressable>
  );
}
