import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      backgroundColor: 'transparent',
    },
    rootOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      // Keep height content-sized so the overlay never steals footer taps.
      bottom: undefined,
      zIndex: 100,
      // Do NOT set elevation here on Android — it forces an opaque white surface
      // and kills translucent frost colors.
    },
    bar: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
    },
    sideSlot: {
      width: 40,
      height: 40,
    },
    title: {
      flex: 1,
      textAlign: 'center',
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '700',
    },
  });
}
