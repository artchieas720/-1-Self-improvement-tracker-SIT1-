import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={S.ACTION_BACK}
            onPress={wroc}
            style={{
              width: size.minTouch,
              height: size.minTouch,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={[text.h2, { color: color.text }]}>‹</Text>
          </Pressable>
          <Text
            accessibilityRole="header"
            style={[text.label, { color: color.text, flex: 1, textAlign: 'center' }]}
          >
            {S.HELP_TITLE}
          </Text>
          <View style={{ width: size.minTouch }} />
        </View>

        <Sekcja tytul={S.METRIC_GOAL} akapity={S.HELP_GOAL}>
          <Text
            accessibilityLabel={S.HELP_GOAL_FORMULA_A11Y}
            style={[text.label, { color: color.text, textAlign: 'center' }]}
          >
            {S.HELP_GOAL_FORMULA}
          </Text>
          <Text style={[text.caption, { color: color.textSecondary }]}>{S.HELP_GOAL_EXAMPLE}</Text>
        </Sekcja>

        <Sekcja tytul={S.METRIC_OVERALL} akapity={S.HELP_OVERALL}>
          <Text style={[text.caption, { color: color.textSecondary }]}>
            {S.HELP_OVERALL_EXAMPLE}
          </Text>
        </Sekcja>

        <Sekcja tytul={S.METRIC_SATURATION} akapity={S.HELP_SATURATION} />

        <Sekcja tytul={S.HELP_DAY_TITLE} akapity={S.HELP_DAY} />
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
