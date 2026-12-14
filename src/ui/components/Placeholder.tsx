import { Text, View } from 'react-native';

import { useTheme } from '@/ui/ThemeContext';

/** Zaślepka ekranu zakładki do czasu Sprintu B/C. */
export function Placeholder({ title }: { title: string }) {
  const { color, text } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={[text.h1, { color: color.text }]}>{title}</Text>
    </View>
  );
}
