import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Text, View } from 'react-native';

import { delta, wskaznikCelu } from '@/domain/wskaznik';
import { pkt, zmianaPkt } from '@/ui/format';
import { S } from '@/ui/strings.pl';

// Figma 01 „Karty postępu”: karty 296×184, stos 358×330. Miejsca od spodu stosu: środek karty
// (względem lewego górnego rogu stosu, minus połowa karty) i obrót.
const SZER = 296;
const WYS = 184;
const MIEJSCA = { x: [54.8, 34.1, 17], y: [10.1, 73.5, 137.6], obrot: ['-11deg', '-4deg', '3deg'] };
const PROG = 90; // tyle px w bok albo szybki ruch przerzuca kartę na spód

type Karta = { etykieta: string; w: number; p: number; wyglad: 'ciemna' | 'zmierzch' | 'kolor' };

// Wyniki liczy ten sam wzór co aplikacja: dzień 1, tydzień codziennie, cel z README (10 w., 2 p.).
const KARTY: Karta[] = [
  { etykieta: S.WELCOME_CARD_DAY, w: 0, p: 0, wyglad: 'ciemna' },
  { etykieta: S.WELCOME_CARD_WEEK, w: 4, p: 0, wyglad: 'zmierzch' },
  { etykieta: S.WELCOME_CARD_GOAL, w: 10, p: 2, wyglad: 'kolor' },
];

const WYGLAD = {
  ciemna: { backgroundColor: '#26262C', borderWidth: 1, borderColor: '#3A3A42', tekst: '#B4B4BC' },
  zmierzch: {
    backgroundImage: 'linear-gradient(90deg, #5F587D 0%, #4F6E7C 55%, #587A6C 100%)',
    tekst: '#FFFFFF',
  },
  kolor: {
    backgroundImage: 'linear-gradient(90deg, #BF9CFC 0%, #7BDCF4 50%, #86EABB 100%)',
    boxShadow: '0px 24px 60px rgba(66,205,240,0.35), inset 0px 1px 2px rgba(255,255,255,0.7)',
    tekst: '#0B0B0F',
  },
} as const;

/**
 * Animacje i gest stosu poza Reactem: kolejność potrzebna w zdarzeniach żyje w domknięciu,
 * a React dostaje ją przez `pokaz` tylko do zIndex.
 */
function stworzStos(pokaz: (kolejnosc: number[]) => void) {
  // kolejność od spodu do wierzchu; miejsce karty = jej indeks w tej tablicy
  let kolejnosc = [0, 1, 2];
  let bezRuchu = false; // ustawienie systemowe „Ogranicz ruch”
  void AccessibilityInfo.isReduceMotionEnabled().then((v) => (bezRuchu = v));
  const miejsce = KARTY.map((_, i) => new Animated.Value(i));
  const ruch = KARTY.map(() => new Animated.ValueXY());
  const widac = KARTY.map(() => new Animated.Value(1));
  const wierzch = () => kolejnosc[kolejnosc.length - 1];

  const przerzuc = (kierunek: number, vy: number) => {
    const id = wierzch();
    const nowa = [id, ...kolejnosc.slice(0, -1)];
    const naSpod = () => {
      ruch[id].setValue({ x: 0, y: 0 });
      kolejnosc = nowa;
      pokaz(nowa);
      if (bezRuchu) return nowa.forEach((k, i) => miejsce[k].setValue(i));
      // przerzucona karta wyłania się zza stosu, pozostałe sprężyście idą o miejsce w górę
      miejsce[id].setValue(-0.7);
      widac[id].setValue(0);
      Animated.parallel([
        ...nowa.map((k, i) =>
          Animated.spring(miejsce[k], {
            toValue: i,
            friction: 7,
            tension: 60,
            useNativeDriver: true,
          }),
        ),
        Animated.timing(widac[id], { toValue: 1, duration: 260, useNativeDriver: true }),
      ]).start();
    };
    if (bezRuchu) return naSpod();
    Animated.timing(ruch[id], {
      toValue: { x: kierunek * 480, y: vy * 120 },
      duration: 220,
      useNativeDriver: true,
    }).start(naSpod);
  };

  const gest = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_, g) => ruch[wierzch()].setValue({ x: g.dx, y: g.dy * 0.4 }),
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > PROG || Math.abs(g.vx) > 0.6)
        return przerzuc(Math.sign(g.dx || g.vx), g.vy);
      Animated.spring(ruch[wierzch()], {
        toValue: { x: 0, y: 0 },
        friction: 6,
        useNativeDriver: true,
      }).start();
    },
    onPanResponderTerminate: () => ruch[wierzch()].setValue({ x: 0, y: 0 }),
  });

  /** Podpowiedź, że karty się przesuwa: wierzchnia karta raz lekko odjeżdża w bok i wraca. */
  const podpowiedz = () => {
    if (bezRuchu) return;
    const r = ruch[wierzch()];
    Animated.sequence([
      Animated.timing(r, { toValue: { x: -28, y: 0 }, duration: 260, useNativeDriver: true }),
      Animated.spring(r, { toValue: { x: 0, y: 0 }, friction: 5, useNativeDriver: true }),
    ]).start();
  };

  return { miejsce, ruch, widac, gest, podpowiedz };
}

/**
 * Stos kart z ekranu powitalnego. Wierzchnią kartę można przesunąć palcem: po mocnym ruchu odlatuje
 * w bok i wraca na spód, a reszta przesuwa się o miejsce w górę. Ozdoba: czytnik ekranu ją pomija.
 */
export function KartyPowitania() {
  const [kolejnosc, setKolejnosc] = useState([0, 1, 2]);
  const [{ miejsce, ruch, widac, gest, podpowiedz }] = useState(() => stworzStos(setKolejnosc));

  useEffect(() => {
    const t = setTimeout(podpowiedz, 900);
    return () => clearTimeout(t);
  }, [podpowiedz]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: 358, height: 330, alignSelf: 'center' }}
      {...gest.panHandlers}
    >
      {KARTY.map((karta, id) => {
        const wyglad = WYGLAD[karta.wyglad];
        const { tekst, ...tlo } = wyglad;
        const wynik = wskaznikCelu(karta.w, karta.p);
        return (
          <Animated.View
            key={karta.etykieta}
            style={{
              position: 'absolute',
              width: SZER,
              height: WYS,
              borderRadius: 22,
              padding: 18,
              justifyContent: 'space-between',
              zIndex: kolejnosc.indexOf(id),
              opacity: widac[id],
              transform: [
                {
                  translateX: Animated.add(
                    miejsce[id].interpolate({ inputRange: [0, 1, 2], outputRange: MIEJSCA.x }),
                    ruch[id].x,
                  ),
                },
                {
                  translateY: Animated.add(
                    miejsce[id].interpolate({ inputRange: [0, 1, 2], outputRange: MIEJSCA.y }),
                    ruch[id].y,
                  ),
                },
                {
                  rotate: miejsce[id].interpolate({
                    inputRange: [0, 1, 2],
                    outputRange: MIEJSCA.obrot,
                  }),
                },
                // przechył za palcem
                {
                  rotate: ruch[id].x.interpolate({
                    inputRange: [-300, 300],
                    outputRange: ['-14deg', '14deg'],
                  }),
                },
              ],
              ...tlo,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: tekst, fontSize: 18, fontWeight: '700', letterSpacing: -0.9 }}>
                {S.BRAND}
              </Text>
              <Text style={{ color: tekst, fontSize: 13, lineHeight: 18 }}>{karta.etykieta}</Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
              }}
            >
              <Text
                style={{
                  color: tekst,
                  fontSize: 32,
                  lineHeight: 38,
                  fontWeight: '700',
                  letterSpacing: -0.64,
                }}
              >
                {pkt(wynik)}
              </Text>
              {karta.wyglad === 'kolor' && (
                <View
                  style={{
                    borderRadius: 13,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    backgroundImage:
                      'linear-gradient(90deg, rgba(255,255,255,0.09), rgba(255,255,255,0.04))',
                    boxShadow: '0px 4px 12px rgba(20,20,41,0.08)',
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.35)',
                  }}
                >
                  <Text style={{ color: tekst, fontSize: 13, lineHeight: 18 }}>
                    {zmianaPkt(delta(100, wynik))}
                  </Text>
                </View>
              )}
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}
