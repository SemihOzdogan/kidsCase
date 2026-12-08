import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    wrap: {
      marginBottom: 12,
      padding: 12,
      borderRadius: 14,
      backgroundColor: colors.white,
      gap: 8,
    },
    label: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '700',
    },
    row: {
      flexDirection: 'row',
      gap: 8,
    },
    chip: {
      flex: 1,
      minHeight: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.pageAlt,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipActive: {
      backgroundColor: colors.mintSoft,
      borderColor: colors.greenDeep,
    },
    chipText: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: '600',
    },
    chipTextActive: {
      color: colors.darkGreen,
      fontWeight: '700',
    },
  });
}
