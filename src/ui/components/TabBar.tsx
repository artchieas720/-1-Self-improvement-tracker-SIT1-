import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Image, Platform, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/ui/components/Glass';
import { S } from '@/ui/strings.pl';
import { theme, useTheme } from '@/ui/ThemeContext';

const IKONY: Record<string, number> = {
  index: require('../../../assets/icons/start.png'),
  goals: require('../../../assets/icons/cele.png'),
  stats: require('../../../assets/icons/statystyki.png'),
  profile: require('../../../assets/icons/profil.png'),
};

/** Odstęp paska od dołu: 22 px z Figmy; na Androidzie nad przyciskami systemu. */
function useOdstepPaska() {
  const { bottom } = useSafeAreaInsets();
  return Platform.OS === 'ios' ? 22 : bottom + theme.space.s;
}

/** Wysokość zajęta przez pływający pasek, żeby treść i komunikaty kończyły się nad nim. */
export const useMiejsceNaPasek = () => useOdstepPaska() + theme.size.tabBar + theme.space.m;

/** Pływający pasek zakładek z „+” (ICK 07, „Pasek zakładek (liquid glass)”). */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { color, text, space, size } = useTheme();
  const bottom = useOdstepPaska();
  const promien = size.tabBar / 2;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: size.screenMargin,
        right: size.screenMargin,
        bottom,
        flexDirection: 'row',
        gap: space.s,
      }}
    >
      <Glass nadTrescia style={{ flex: 1, height: size.tabBar, borderRadius: promien }}>
        <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: 'row', padding: 6 }}>
          {state.routes.map((route, i) => {
            const aktywna = state.index === i;
            const { title } = descriptors[route.key].options;
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityLabel={title}
                accessibilityState={{ selected: aktywna }}
                onPress={() => {
                  const zdarzenie = emitter.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!aktywna && !zdarzenie.defaultPrevented) navigateToTab(route.key);
                }}
                style={[
                  {
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    borderRadius: promien,
                  },
                  aktywna && {
                    backgroundColor: 'rgba(255,255,255,0.82)',
                    boxShadow: '0px 2px 8px rgba(20,20,41,0.1)',
                  },
                ]}
              >
                <Image
                  source={IKONY[route.name]}
                  style={{
                    width: 22,
                    height: 22,
                    tintColor: aktywna ? color.text : color.textOnBg,
                  }}
                />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  maxFontSizeMultiplier={1.2}
                  style={[text.caption, { color: aktywna ? color.text : color.textOnBg }]}
                >
                  {title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Glass>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={S.ACTION_ADD_GOAL}
        onPress={() => router.push('/goal/new')}
      >
        <Glass
          nadTrescia
          interactive
          style={{
            width: size.tabBar,
            height: size.tabBar,
            borderRadius: promien,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Image
            source={require('../../../assets/icons/plus.png')}
            style={{ width: 26, height: 26, tintColor: color.text }}
          />
        </Glass>
      </Pressable>
    </View>
  );
}
