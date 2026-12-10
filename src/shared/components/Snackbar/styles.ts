import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export const SNACKBAR_GREEN = '#70FFB2';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    host: {
      position: 'absolute',
      left: 16,
      right: 16,
      zIndex: 300,
      elevation: 20,
    },
    hostTop: {
      top: 0,
    },
    hostBottom: {
      bottom: 0,
    },
    hostInline: {
      width: '100%',
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: SNACKBAR_GREEN,
      borderRadius: 14,
      paddingVertical: 14,
      paddingHorizontal: 14,
      shadowColor: colors.cardShadow,
      shadowOpacity: 0.16,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 5,
    },
    icon: {
      width: 36,
      height: 36,
    },
    copy: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: colors.ink,
      fontSize: 15,
      fontWeight: '700',
    },
    message: {
      color: colors.ink,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    close: {
      width: 28,
      height: 28,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: colors.ink,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
