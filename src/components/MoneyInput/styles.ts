import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../theme';

/** From Figma / design screenshots (aktif & pasif). */
export function createMoneyInputTokens(colors: ColorTokens) {
  return {
    activeBorder: colors.textPrimary,
    activeValue: colors.textPrimary,
    activeLabel: colors.muted,
    passiveBorder: colors.mutedSoft,
    passiveValue: colors.mutedSoft,
    passiveLabel: colors.mutedSoft,
    fieldFill: colors.white,
    focusBorder: colors.green,
  } as const;
}

export function createStyles(colors: ColorTokens) {
  const moneyInputTokens = createMoneyInputTokens(colors);

  return StyleSheet.create({
    field: {
      borderWidth: 1.5,
      borderColor: moneyInputTokens.activeBorder,
      borderRadius: 12,
      minHeight: 56,
      paddingHorizontal: 14,
      paddingTop: 18,
      paddingBottom: 10,
      justifyContent: 'center',
      backgroundColor: moneyInputTokens.fieldFill,
    },
    fieldFocused: {
      borderColor: moneyInputTokens.focusBorder,
    },
    fieldDisabled: {
      // Passive: keep white fill — only border/text go grey.
      backgroundColor: moneyInputTokens.fieldFill,
      borderColor: moneyInputTokens.passiveBorder,
      borderWidth: 1.5,
    },
    label: {
      position: 'absolute',
      top: -8,
      left: 12,
      paddingHorizontal: 4,
      backgroundColor: colors.white,
      color: moneyInputTokens.activeLabel,
      fontSize: 12,
      fontWeight: '500',
    },
    labelDisabled: {
      color: moneyInputTokens.passiveLabel,
    },
    input: {
      color: moneyInputTokens.activeValue,
      fontSize: 16,
      fontWeight: '600',
      padding: 0,
      margin: 0,
    },
    inputDisabled: {
      color: moneyInputTokens.passiveValue,
    },
  });
}
