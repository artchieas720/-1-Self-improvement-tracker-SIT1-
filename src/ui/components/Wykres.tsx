import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import type { PunktWykresu } from '@/domain/wykres';
import { data, pkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

const WYSOKOSC = 130;
const MARGINES = 12; // miejsce na kropki przy krawędziach

export const krotka = (doba: string) => {
  const [, m, d] = doba.split('-').map(Number);
  return `${d} ${S.MONTHS_SHORT[m - 1]}`; // „14 paź”
};

/**
 * Wykres liniowy wskaźnika celu (F15) w react-native-svg. Dotknięcie wybiera najbliższy
 * punkt; czytnik ekranu przesuwa wybór akcjami increment/decrement. Zmiana zakresu = nowy `key`.
 */
export function Wykres({ seria }: { seria: readonly PunktWykresu[] }) {
  const { color, text, space } = useTheme();
  const [szer, setSzer] = useState(0);
  const [wybrany, setWybrany] = useState<number | null>(null);
  const n = seria.length;
  if (n === 0) return null;

  const wart = seria.map((p) => p.wartosc);
  let min = Math.min(...wart, 100); // linia bazowa (start) zawsze w kadrze
  let max = Math.max(...wart, 100);
  if (max - min < 1e-9) {
    min -= 1;
    max += 1; // jedna wartość: linia pozioma pośrodku
  }
  const zapas = (max - min) * 0.15;
  min -= zapas;
  max += zapas;
  const wewn = WYSOKOSC - 2 * MARGINES;
  const x = (i: number) => (n === 1 ? szer / 2 : MARGINES + (i * (szer - 2 * MARGINES)) / (n - 1));
  const y = (v: number) => MARGINES + wewn * (1 - (v - min) / (max - min));
  const linia = seria.map((p, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(p.wartosc)}`).join(' ');
  const sel = wybrany === null ? null : Math.min(wybrany, n - 1);
  const opis = (p: PunktWykresu) =>
    `${krotka(p.day)} · ${pkt(p.wartosc)}${p.pominiecie ? ` · ${S.ENTRY_MISSED}` : ''}`;
  const przesun = (d: number) => setWybrany(Math.max(0, Math.min(n - 1, (sel ?? n - 1) + d)));
  const ostatni = seria[n - 1];

  return (
    <View style={{ gap: space.xs }}>
      <Text
        accessibilityLiveRegion="polite"
        style={[text.caption, { color: color.text, minHeight: 18 }]}
      >
        {sel === null ? '' : opis(seria[sel])}
      </Text>
      <Pressable
        accessible
        accessibilityLabel={S.CHART_LABEL(data(seria[0].day), data(ostatni.day))}
        accessibilityValue={{ text: opis(seria[sel ?? n - 1]) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => przesun(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        onPress={(e) => {
          const px = e.nativeEvent.locationX;
          let najblizszy = 0;
          for (let i = 1; i < n; i++)
            if (Math.abs(x(i) - px) < Math.abs(x(najblizszy) - px)) najblizszy = i;
          setWybrany(najblizszy);
        }}
        onLayout={(e) => setSzer(e.nativeEvent.layout.width)}
        style={{ height: WYSOKOSC }}
      >
        {szer > 0 && (
          <Svg width={szer} height={WYSOKOSC}>
            <Defs>
              <LinearGradient id="obszar" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color.success} stopOpacity={0.22} />
                <Stop offset="1" stopColor={color.success} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Line
              x1={0}
              x2={szer}
              y1={y(100)}
              y2={y(100)}
              stroke={color.border}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
            {n > 1 && (
              <>
                <Path
                  d={`${linia} L ${x(n - 1)} ${WYSOKOSC} L ${x(0)} ${WYSOKOSC} Z`}
                  fill="url(#obszar)"
                />
                <Path
                  d={linia}
                  fill="none"
                  stroke={color.success}
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </>
            )}
            {sel !== null && (
              <Line
                x1={x(sel)}
                x2={x(sel)}
                y1={0}
                y2={WYSOKOSC}
                stroke={color.border}
                strokeWidth={1}
              />
            )}
            {seria.map((p, i) =>
              p.pominiecie && i !== sel ? (
                <Circle key={p.day} cx={x(i)} cy={y(p.wartosc)} r={3.5} fill={color.error} />
              ) : null,
            )}
            <Circle
              cx={x(n - 1)}
              cy={y(ostatni.wartosc)}
              r={9}
              fill={color.success}
              opacity={0.2}
            />
            <Circle
              cx={x(n - 1)}
              cy={y(ostatni.wartosc)}
              r={5}
              fill={color.success}
              stroke={color.surface}
              strokeWidth={2}
            />
            {sel !== null && sel !== n - 1 && (
              <Circle
                cx={x(sel)}
                cy={y(seria[sel].wartosc)}
                r={5.5}
                fill={seria[sel].pominiecie ? color.error : color.success}
                stroke={color.surface}
                strokeWidth={2}
              />
            )}
          </Svg>
        )}
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text
          style={[text.caption, { color: color.textSecondary }]}
        >{`${krotka(seria[0].day)} · ${pkt(seria[0].wartosc)}`}</Text>
        <Text style={[text.caption, { color: color.textSecondary }]}>
          {`${S.CHART_TODAY} · ${pkt(ostatni.wartosc)}`}
        </Text>
      </View>
    </View>
  );
}
