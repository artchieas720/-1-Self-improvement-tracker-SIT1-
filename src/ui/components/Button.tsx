import { ActivityIndicator, Pressable, Text } from 'react-native';

import { useTheme } from '@/ui/ThemeContext';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'text';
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
  const primary = variant === 'primary';
  const inactive = disabled && !loading;
  const fg = primary
    ? inactive
      ? color.onPrimaryDisabled
      : color.onPrimary
    : (labelColor ?? color.link);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled}
      onPress={loading ? undefined : onPress}
      style={({ pressed }) => [
        {
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: space.s,
          transform: [{ scale: pressed && !loading ? 0.97 : 1 }],
        },
        primary
          ? {
              height: size.button,
              borderRadius: size.radiusPill,
              backgroundColor: inactive ? color.primaryDisabled : color.primary,
            }
          : { minHeight: size.minTouch },
      ]}
    >
      {loading && <ActivityIndicator color={fg} />}
      <Text style={[text.label, { color: fg }]}>{loading ? (loadingTitle ?? title) : title}</Text>
    </Pressable>
  );
}
