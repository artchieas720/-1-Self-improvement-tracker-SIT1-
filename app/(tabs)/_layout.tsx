import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/ui/components/TabBar';
import { S } from '@/ui/strings.pl';
import { useTheme } from '@/ui/ThemeContext';

export default function TabsLayout() {
  const { tlo } = useTheme();
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: tlo }}
      tabBar={(props) => <TabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: S.TAB_START }} />
      <Tabs.Screen name="goals" options={{ title: S.TAB_GOALS }} />
      <Tabs.Screen name="stats" options={{ title: S.TAB_STATS }} />
      <Tabs.Screen name="profile" options={{ title: S.TAB_PROFILE }} />
    </Tabs>
  );
}
