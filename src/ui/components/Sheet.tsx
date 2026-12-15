import type { ReactNode } from 'react';
import { Modal, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/ui/ThemeContext';

type Props = { title: string; onClose: () => void; children: ReactNode };

/** Arkusz od dołu ekranu (ICK 07a, 08, 09a). Android „wstecz” zamyka go jak przycisk zamknięcia. */
export function Sheet({ title, onClose, children }: Props) {
  const { color, text, space } = useTheme();
  return (
    <Modal transparent visible animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(11,11,15,0.4)' }}>
        <SafeAreaView
          edges={['bottom']}
          accessibilityViewIsModal
          style={{
            backgroundColor: color.surface,
            borderTopLeftRadius: space.xl,
            borderTopRightRadius: space.xl,
          }}
        >
          <View style={{ padding: space.l, gap: space.m }}>
            <Text
              accessibilityRole="header"
              style={[text.h2, { color: color.text, textAlign: 'center' }]}
            >
              {title}
            </Text>
            {children}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
