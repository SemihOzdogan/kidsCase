import { StyleSheet } from 'react-native';
import { fonts, type ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingHorizontal: 28,
      paddingVertical: 24,
    },
    icon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.dangerSoft,
      marginBottom: 4,
    },
    title: {
      color: colors.textPrimary,
      fontFamily: fonts.semiBold,
      fontSize: 17,
      textAlign: 'center',
    },
    message: {
      color: colors.muted,
      fontFamily: fonts.regular,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
    button: {
      marginTop: 10,
      minWidth: 140,
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.ink,
      alignItems: 'center',
    },
    buttonText: {
      color: colors.onInk,
      fontFamily: fonts.semiBold,
      fontSize: 14,
    },
  });
}
