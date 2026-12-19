import { View } from 'react-native';

/** Mini-wykres bez svg: linia z obróconych View, jak w Wykresie. Czysto dekoracyjny (wartość jest obok). */
export function Sparkline({
  seria,
  kolor,
  szerokosc = 64,
  wysokosc = 24,
}: {
  seria: readonly number[];
  kolor: string;
  szerokosc?: number;
  wysokosc?: number;
}) {
  const n = seria.length;
  if (n < 2) return null;
  const min = Math.min(...seria);
  const rozstep = Math.max(Math.max(...seria) - min, 1e-9);
  const m = 2;
  const x = (i: number) => (i * szerokosc) / (n - 1);
  const y = (v: number) => m + (wysokosc - 2 * m) * (1 - (v - min) / rozstep);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: szerokosc, height: wysokosc }}
    >
      {seria.slice(1).map((v, i) => {
        const dx = x(i + 1) - x(i);
        const dy = y(v) - y(seria[i]);
        const dl = Math.hypot(dx, dy);
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: (x(i) + x(i + 1)) / 2 - dl / 2,
              top: (y(seria[i]) + y(v)) / 2 - 1,
              width: dl,
              height: 2,
              borderRadius: 1,
              backgroundColor: kolor,
              transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
            }}
          />
        );
      })}
    </View>
  );
}
