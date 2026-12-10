import { StyleSheet } from 'react-native';
import { type, type ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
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
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 1,
      minWidth: 0,
    },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.txIconBg,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    copy: {
      flex: 1,
      gap: 3,
      minWidth: 0,
    },
    category: {
      color: colors.muted,
      ...type.bodyS,
    },
    title: {
      color: colors.textPrimary,
      ...type.bodyM,
      flexShrink: 1,
    },
    meta: {
      alignItems: 'flex-end',
      gap: 4,
      flexShrink: 0,
      maxWidth: '38%',
    },
    date: {
      color: colors.mutedSoft,
      ...type.bodyXs,
    },
    amount: {
      color: colors.expense,
      ...type.bodyM,
    },
    amountIncome: {
      color: colors.textPrimary,
    },
  });
}
