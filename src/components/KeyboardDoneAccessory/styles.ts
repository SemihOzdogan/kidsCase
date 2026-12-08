import { Platform, StyleSheet } from 'react-native';
import type { ColorTokens } from '../../theme';

export function createStyles(colors: ColorTokens) {
  const barBackground = Platform.OS === 'ios' ? '#D1D3D9' : colors.iconWash;
  /** Solid fill behind translucent keyboard — must not be brand green. */
  const shieldBackground =
    Platform.OS === 'ios' ? '#C8CCD2' : colors.pageAlt;

  return StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFill,
      zIndex: 1000,
      elevation: 1000,
    },
    shield: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: shieldBackground,
    },
    host: {
      position: 'absolute',
      left: 0,
      right: 0,
      backgroundColor: barBackground,
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      minHeight: 44,
      paddingHorizontal: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: Platform.OS === 'ios' ? '#B0B3B8' : colors.border,
      backgroundColor: barBackground,
    },
    spacer: {
      flex: 1,
    },
    button: {
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    buttonText: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
  });
}
