import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    body: { flex: 1 },
    listFlex: { flex: 1 },
    list: {
      paddingHorizontal: 16,
      paddingBottom: 28,
      paddingTop: 4,
    },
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
      fontSize: 12,
      fontWeight: '500',
    },
    title: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    meta: {
      alignItems: 'flex-end',
      gap: 4,
      flexShrink: 0,
      maxWidth: '38%',
    },
    date: {
      color: colors.mutedSoft,
      fontSize: 11,
      fontWeight: '500',
    },
    amount: {
      color: colors.expense,
      fontSize: 14,
      fontWeight: '700',
    },
    amountIncome: {
      color: colors.textPrimary,
    },
    emptyCard: {
      padding: 20,
      borderRadius: 18,
      backgroundColor: colors.white,
      gap: 12,
    },
    emptyText: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
  });
}
