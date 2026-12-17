import { Pressable, Text } from 'react-native';

import { Glass } from '@/ui/components/Glass';
import { useTheme } from '@/ui/ThemeContext';

type Props<K extends string> = {
  opcje: readonly (readonly [K, string])[];
  wybrana: K;
  onChange: (k: K) => void;
};

/** Szklany przełącznik (Figma 12: Tydzień / Miesiąc / Rok). Wybrana opcja ma białe tło jak zakładka. */
export function Segment<K extends string>({ opcje, wybrana, onChange }: Props<K>) {
  const { color, text, size } = useTheme();
  return (
    <Glass
      style={{ flexDirection: 'row', borderRadius: size.minTouch / 2 + 4, padding: 4, gap: 2 }}
    >
      {opcje.map(([k, nazwa]) => {
        const tak = k === wybrana;
        return (
          <Pressable
            key={k}
            accessibilityRole="tab"
            accessibilityState={{ selected: tak }}
            onPress={() => onChange(k)}
            hitSlop={4} // 40 px widocznie, 48 px pola dotyku (NF03)
            style={{
              flex: 1,
              minHeight: size.minTouch - 8,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: size.minTouch / 2,
              backgroundColor: tak ? 'rgba(255,255,255,0.82)' : undefined,
              boxShadow: tak ? '0px 2px 8px rgba(20,20,41,0.10)' : undefined,
            }}
          >
            <Text
              maxFontSizeMultiplier={1.4}
              style={[text.caption, { fontSize: 14, color: tak ? color.text : color.textOnBg }]}
            >
              {nazwa}
            </Text>
          </Pressable>
        );
      })}
    </Glass>
  );
}
