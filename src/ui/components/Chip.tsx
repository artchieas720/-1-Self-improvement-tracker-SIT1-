import { Text, View } from 'react-native';

import { Glass } from '@/ui/components/Glass';
import { useTheme } from '@/ui/ThemeContext';

type Props = {
  tekst: string;
  kolor: string;
  /** Bez tła chip jest szklany. */
  tlo?: string;
  /** Wypełnienie paska przed tekstem w procentach („Kolory X%”). */
  pasek?: number;
};

/** Etykieta z tłem (zmiana dziś, Kolory, zmiana od startu). Kolor zawsze idzie w parze z tekstem (NF04). */
export function Chip({ tekst, kolor, tlo, pasek }: Props) {
  const { color, text, space } = useTheme();
  const styl = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    borderRadius: space.m,
    paddingHorizontal: 12,
    paddingVertical: 7,
  } as const;
  const tresc = (
    <>
      {pasek !== undefined && (
        <View
          style={{
            width: 40,
            height: 6,
            borderRadius: 3,
            overflow: 'hidden',
            backgroundColor: 'rgba(11,11,15,0.12)',
          }}
        >
          <View style={{ width: `${pasek}%`, height: 6, backgroundColor: color.kolory }} />
        </View>
      )}
      <Text style={[text.caption, { color: kolor }]}>{tekst}</Text>
    </>
  );
  return tlo ? (
    <View style={[styl, { backgroundColor: tlo }]}>{tresc}</View>
  ) : (
    <Glass style={styl}>{tresc}</Glass>
  );
}
