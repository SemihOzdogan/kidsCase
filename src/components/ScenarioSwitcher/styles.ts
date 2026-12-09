import { StyleSheet } from 'react-native';
import { fonts, type ColorTokens } from '../../theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    wrap: {
      marginBottom: 16,
      paddingHorizontal: 4,
    },
    label: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '700',
      fontFamily: fonts.bold,
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    row: {
      flexDirection: 'row',
      gap: 8,
    },
    chip: {
      flex: 1,
      minHeight: 40,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 10,
    },
    chipActive: {
      borderColor: colors.greenDeep,
      backgroundColor: colors.mintSoft,
    },
    chipText: {
      color: colors.muted,
      fontSize: 13,
      fontWeight: '700',
      fontFamily: fonts.bold,
    },
    chipTextActive: {
      color: colors.darkGreen,
    },
  });
}
