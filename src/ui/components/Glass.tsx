import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';

const SYSTEMOWE = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  interactive?: boolean;
  /** Pod szkłem przewija się treść: mocniejsze rozmycie, żeby napisy na szkle były czytelne. */
  nadTrescia?: boolean;
};

/** Szkło z Figmy: na iOS 26 systemowe liquid glass, na Androidzie i starszym iOS biel 88% (SWS F14). */
export function Glass({ children, style, interactive = false, nadTrescia = false }: Props) {
  if (SYSTEMOWE) {
    return (
      <GlassView
        glassEffectStyle={nadTrescia ? 'regular' : 'clear'}
        tintColor="rgba(11,11,15,0.05)" // bez tego systemowe szkło jest mleczne, w Figmie ma barwę tła
        colorScheme="light"
        isInteractive={interactive}
        style={style}
      >
        {children}
      </GlassView>
    );
  }
  return (
    <View
      style={[
        {
          // bez rozmycia przewijana treść prześwituje, więc pasek jest prawie kryjący
          backgroundColor: nadTrescia ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.88)',
          borderWidth: 1,
          borderColor: '#FFFFFF',
          boxShadow: '0px 4px 12px rgba(20,20,41,0.12)',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
