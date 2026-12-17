import { Text, View } from 'react-native';

import { useTheme } from '@/ui/ThemeContext';

/** Etykieta z tłem (zmiana dziś, Kolory, zmiana od startu). Kolor zawsze idzie w parze z tekstem (NF04). */
export function Chip({ tekst, kolor, tlo }: { tekst: string; kolor: string; tlo: string }) {
  const { text, space } = useTheme();
  return (
    <View
      style={{
        backgroundColor: tlo,
        borderRadius: space.m,
        paddingHorizontal: space.m,
        paddingVertical: space.s,
      }}
    >
      <Text style={[text.caption, { color: kolor }]}>{tekst}</Text>
    </View>
  );
}
