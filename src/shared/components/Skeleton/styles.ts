import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    bone: {
      backgroundColor: isDark ? colors.iconWash : colors.border,
    },
  });
}

export function createTransactionRowStyles(colors: ColorTokens) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.white,
      paddingHorizontal: 14,
      paddingVertical: 14,
      borderRadius: 16,
      marginBottom: 10,
    },
    copy: {
      flex: 1,
      gap: 8,
    },
    meta: {
      alignItems: 'flex-end',
      gap: 8,
    },
  });
}
