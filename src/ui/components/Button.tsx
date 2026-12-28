import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Glass } from '@/ui/components/Glass';
import { useTheme } from '@/ui/ThemeContext';

type Props = {
  title: string;
  onPress: () => void;
  /** primary – czarna pigułka; glass – szklana pigułka (Figma „Zamknij”, „Nie teraz”);
   *  surface – biała pigułka na ciemnym tle (ekran powitalny); text – sam tekst. */
  variant?: 'primary' | 'glass' | 'surface' | 'text';
  disabled?: boolean;
  loading?: boolean;
  loadingTitle?: string;
  color?: string;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  loadingTitle,
  color: labelColor,
}: Props) {
  const { color, text, size, space } = useTheme();
  const inactive = disabled && !loading;
  const fg =
    variant === 'primary'
      ? inactive
        ? color.onPrimaryDisabled
        : color.onPrimary
      : variant === 'text'
        ? (labelColor ?? color.link)
        : (labelColor ?? color.text);
  const pigulka = {
    height: size.button,
    borderRadius: size.radiusPill,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: space.s,
  } as const;
  const tresc = (
    <>
      {loading && <ActivityIndicator color={fg} />}
      <Text style={[text.label, { color: fg }]}>{loading ? (loadingTitle ?? title) : title}</Text>
    </>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled}
      onPress={loading ? undefined : onPress}
      style={({ pressed }) => ({
        transform: [{ scale: pressed && !loading ? 0.97 : 1 }],
        opacity: inactive && variant !== 'primary' ? 0.5 : 1,
      })}
    >
      {variant === 'glass' ? (
        <Glass interactive style={pigulka}>
          {tresc}
        </Glass>
      ) : variant === 'text' ? (
        <View style={[pigulka, { height: undefined, minHeight: size.minTouch }]}>{tresc}</View>
      ) : (
        <View
          style={[
            pigulka,
            {
              backgroundColor:
                variant === 'surface'
                  ? color.surface
                  : inactive
                    ? color.primaryDisabled
                    : color.primary,
            },
          ]}
        >
          {tresc}
        </View>
      )}
    </Pressable>
  );
}
