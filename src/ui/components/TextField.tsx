import { type ReactNode, useState } from 'react';
import { Text, TextInput, type TextInputProps, View } from 'react-native';

import { useTheme } from '@/ui/ThemeContext';

type Props = TextInputProps & {
  label: string;
  error?: string | false;
  /** Element po prawej stronie pola, np. „pokaż hasło” (Figma 02). */
  prawo?: ReactNode;
};

/** Pole z Figmy 02/03: biała karta z podpisem w środku, obrys 2 px przy fokusie albo błędzie. */
export function TextField({ label, error, style, prawo, onFocus, onBlur, ...rest }: Props) {
  const { color, text, space } = useTheme();
  const [fokus, setFokus] = useState(false);
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 64,
          paddingLeft: space.m,
          paddingRight: prawo ? space.xs : space.m,
          paddingVertical: space.s,
          backgroundColor: color.surface,
          borderRadius: space.m,
          borderWidth: 2,
          borderColor: error ? color.error : fokus ? color.fokus : color.surface,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[text.caption, { color: color.textSecondary }]}>{label}</Text>
          <TextInput
            accessibilityLabel={label}
            placeholderTextColor={color.textSecondary}
            onFocus={(e) => {
              setFokus(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFokus(false);
              onBlur?.(e);
            }}
            // bez lineHeight i paddingu pionowego – na iOS ucinały dolne wydłużenia liter
            style={[
              { fontSize: text.body.fontSize, color: color.text, height: 26, padding: 0 },
              style,
            ]}
            {...rest}
          />
          {/* błąd w karcie, nie na tle: na plamach koloru czerwony nie ma kontrastu 4,5:1 */}
          {error ? (
            <Text style={[text.caption, { color: color.error }]} accessibilityRole="alert">
              {`⚠ ${error}`}
            </Text>
          ) : null}
        </View>
        {prawo}
      </View>
    </View>
  );
}
