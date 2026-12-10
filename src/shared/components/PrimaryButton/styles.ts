import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    button: {
      minHeight: 52,
      borderRadius: 14,
      backgroundColor: colors.green,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    label: {
      color: colors.ink,
      fontSize: 16,
      fontWeight: '700',
    },
    danger: {
      backgroundColor: colors.white,
      borderWidth: 1.5,
      borderColor: colors.danger,
    },
    dangerLabel: {
      color: colors.danger,
    },
    outline: {
      backgroundColor: colors.white,
      borderWidth: 1.5,
      borderColor: colors.textPrimary,
    },
    outlineLabel: {
      color: colors.textPrimary,
    },
    disabled: {
      backgroundColor: colors.border,
    },
    disabledLabel: {
      color: colors.muted,
    },
  });
}
