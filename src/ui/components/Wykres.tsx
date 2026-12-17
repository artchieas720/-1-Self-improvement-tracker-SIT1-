import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { PunktWykresu } from '@/domain/wykres';
import { data, pkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

const WYSOKOSC = 160;
const MARGINES = 12; // miejsce na kropki przy krawędziach
const KROPKA = 8;

const krotka = (doba: string) => data(doba).slice(0, 5); // „14.10”

/**
 * Wykres liniowy wskaźnika celu (F15) bez svg: linia z obróconych View. Dotknięcie wybiera najbliższy
 * punkt; czytnik ekranu przesuwa wybór akcjami increment/decrement. Zmiana zakresu = nowy `key`.
 */
export function Wykres({ seria }: { seria: readonly PunktWykresu[] }) {
  const { color, text, space } = useTheme();
  const [szer, setSzer] = useState(0);
  const [wybrany, setWybrany] = useState<number | null>(null);
  const n = seria.length;
  if (n === 0) return null;

  const wart = seria.map((p) => p.wartosc);
  let min = Math.min(...wart);
  let max = Math.max(...wart);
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
          <>
            {100 > min && 100 < max && (
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: y(100),
                  borderTopWidth: 1,
                  borderStyle: 'dashed',
                  borderColor: color.border,
                }}
              />
            )}
            {sel !== null && (
              <View
                style={{
                  position: 'absolute',
                  left: x(sel) - 0.5,
                  top: 0,
                  width: 1,
                  height: WYSOKOSC,
                  backgroundColor: color.border,
                }}
              />
            )}
            {seria.slice(1).map((p, k) => {
              const dx = x(k + 1) - x(k);
              const dy = y(p.wartosc) - y(seria[k].wartosc);
              const dl = Math.hypot(dx, dy);
              return (
                <View
                  key={p.day}
                  style={{
                    position: 'absolute',
                    left: (x(k) + x(k + 1)) / 2 - dl / 2,
                    top: (y(seria[k].wartosc) + y(p.wartosc)) / 2 - 1.5,
                    width: dl,
                    height: 3,
                    borderRadius: 1.5,
                    backgroundColor: color.success,
                    transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
                  }}
                />
              );
            })}
            {seria.map((p, i) => {
              const wyb = i === sel;
              const r = wyb ? 6 : KROPKA / 2;
              if (!p.pominiecie && !wyb && n > 1) return null;
              return (
                <View
                  key={p.day}
                  style={{
                    position: 'absolute',
                    left: x(i) - r,
                    top: y(p.wartosc) - r,
                    width: 2 * r,
                    height: 2 * r,
                    borderRadius: r,
                    backgroundColor: p.pominiecie ? color.error : color.success,
                    borderWidth: wyb ? 2 : 0,
                    borderColor: color.surface,
                  }}
                />
              );
            })}
          </>
        )}
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[text.caption, { color: color.textSecondary }]}>{opis(seria[0])}</Text>
        <Text style={[text.caption, { color: color.textSecondary }]}>
          {`${S.CHART_TODAY} · ${pkt(ostatni.wartosc)}`}
        </Text>
      </View>
    </View>
  );
}
