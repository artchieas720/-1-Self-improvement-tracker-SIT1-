import { Image, type ImageSourcePropType, Pressable } from 'react-native';

import { Glass } from '@/ui/components/Glass';
import { useTheme } from '@/ui/ThemeContext';

type Props = {
  ikona: ImageSourcePropType;
  /** Etykieta dla czytnika ekranu – przycisk nie ma tekstu. */
  opis: string;
  onPress: () => void;
  disabled?: boolean;
  /** Średnica szklanego koła; pole dotyku zawsze ma co najmniej 48 px (NF03). */
  rozmiar?: number;
};

/** Okrągły szklany przycisk z ikoną (Figma: wstecz, więcej, zamknij, statystyki, kalendarz). */
export function IconButton({ ikona, opis, onPress, disabled = false, rozmiar = 40 }: Props) {
  const { color, size } = useTheme();
  const pole = Math.max(size.minTouch, rozmiar);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={opis}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: pole,
        height: pole,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Glass
        interactive
        style={{
          width: rozmiar,
          height: rozmiar,
          borderRadius: rozmiar / 2,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image source={ikona} tintColor={color.text} style={{ width: 20, height: 20 }} />
      </Glass>
    </Pressable>
  );
}
