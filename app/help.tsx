import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IKONY } from '@/ui/ikony';
import { S } from '@/ui/strings.pl';
import { plamyDlaKolorow } from '@/ui/tlo';
import { useTheme } from '@/ui/ThemeContext';
import { IconButton } from '@/ui/components/IconButton';

/**
 * Pomoc „Jak liczymy postęp” (ICK 16, NF12): wskaźnik celu, wskaźnik ogólny i Kolory.
 * Kolory rosną o 5 p.p. raz na dobę z zaliczeniem, nie za każde zaliczenie (poprawka względem Figmy).
 */
export default function HelpScreen() {
  const { color, text, space, size } = useTheme();
  const wroc = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: size.screenMargin,
          paddingBottom: space.xxl,
          gap: space.l,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton ikona={IKONY.wstecz} opis={S.ACTION_BACK} onPress={wroc} />
          <Text
            accessibilityRole="header"
            style={[text.label, { color: color.text, flex: 1, textAlign: 'center' }]}
          >
            {S.HELP_TITLE}
          </Text>
          <View style={{ width: size.minTouch }} />
        </View>

        <Sekcja tytul={S.METRIC_GOAL} akapity={S.HELP_GOAL}>
          <View
            style={{
              backgroundColor: '#F3F3F5',
              borderRadius: space.m,
              padding: space.m,
              gap: space.xs,
            }}
          >
            <Text
              accessibilityLabel={S.HELP_GOAL_FORMULA_A11Y}
              style={[text.label, { color: color.text }]}
            >
              {S.HELP_GOAL_FORMULA}
            </Text>
            <Text style={[text.caption, { color: color.textSecondary }]}>
              {S.HELP_GOAL_EXAMPLE}
            </Text>
          </View>
        </Sekcja>

        <Sekcja tytul={S.METRIC_OVERALL} akapity={S.HELP_OVERALL}>
          <Text style={[text.caption, { color: color.textSecondary }]}>
            {S.HELP_OVERALL_EXAMPLE}
          </Text>
        </Sekcja>

        <Sekcja tytul={S.METRIC_SATURATION} akapity={S.HELP_SATURATION}>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            {[0, 50, 100].map((k) => (
              <View
                key={k}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: space.s,
                  backgroundColor: '#F3F3F5',
                  borderRadius: space.m,
                  paddingVertical: space.s,
                }}
              >
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: plamyDlaKolorow(k)[0],
                  }}
                />
                <Text style={[text.caption, { color: color.text }]}>{`${k}%`}</Text>
              </View>
            ))}
          </View>
        </Sekcja>

        <Sekcja tytul={S.HELP_DAY_TITLE} akapity={S.HELP_DAY} />

        <Text style={[text.caption, { color: color.textOnBg }]}>{S.HELP_COLORS_NOTE}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Sekcja(p: { tytul: string; akapity: readonly string[]; children?: ReactNode }) {
  const { color, text, space } = useTheme();
  return (
    <View
      style={{
        backgroundColor: color.surface,
        borderRadius: space.l,
        padding: space.m,
        gap: space.s,
      }}
    >
      <Text accessibilityRole="header" style={[text.h2, { color: color.text }]}>
        {p.tytul}
      </Text>
      {p.akapity.map((a) => (
        <Text key={a} style={[text.body, { color: color.text }]}>
          {a}
        </Text>
      ))}
      {p.children}
    </View>
  );
}
