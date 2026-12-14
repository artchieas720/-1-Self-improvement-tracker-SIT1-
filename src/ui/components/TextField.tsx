import { Text, TextInput, type TextInputProps, View } from 'react-native';

import { useTheme } from '@/ui/ThemeContext';

type Props = TextInputProps & { label: string; error?: string | false };

export function TextField({ label, error, style, ...rest }: Props) {
  const { color, text, space, size } = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <Text style={[text.caption, { color: color.textSecondary }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={color.textSecondary}
        style={[
          // bez lineHeight i paddingu pionowego – na iOS ucinały dolne wydłużenia liter w polu 56 px
          { fontSize: text.body.fontSize },
          {
            color: color.text,
            backgroundColor: color.surface,
            height: size.button,
            paddingHorizontal: space.m,
            borderWidth: 1,
            borderColor: error ? color.error : color.border,
            borderRadius: space.m,
          },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text style={[text.caption, { color: color.error }]} accessibilityRole="alert">
          {`⚠ ${error}`}
        </Text>
      ) : null}
    </View>
  );
}
