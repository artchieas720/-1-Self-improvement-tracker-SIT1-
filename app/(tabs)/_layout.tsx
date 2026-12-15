import { Tabs } from 'expo-router/js-tabs';

import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

export default function TabsLayout() {
  const { color, size, text, tlo } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: tlo,
        tabBarStyle: { backgroundColor: color.surface, height: size.tabBar },
        tabBarActiveTintColor: color.text,
        tabBarInactiveTintColor: color.textSecondary,
        tabBarLabelStyle: { fontSize: text.caption.fontSize },
        tabBarIconStyle: { display: 'none' }, // bez ikon nawigator rysuje trójkąty zastępcze
      }}
    >
      <Tabs.Screen name="index" options={{ title: S.TAB_START }} />
      <Tabs.Screen name="goals" options={{ title: S.TAB_GOALS }} />
      <Tabs.Screen name="stats" options={{ title: S.TAB_STATS }} />
      <Tabs.Screen name="profile" options={{ title: S.TAB_PROFILE }} />
    </Tabs>
  );
}
