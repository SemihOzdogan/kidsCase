import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    body: {
      flex: 1,
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 6,
      paddingBottom: 12,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 18,
    },
    summaryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      backgroundColor: `${colors.danger}14`,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 16,
      marginBottom: 14,
    },
    summaryIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.white,
      alignItems: 'center',
      justifyContent: 'center',
    },
    summaryCopy: {
      flex: 1,
      gap: 3,
      minWidth: 0,
    },
    summaryTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '700',
    },
    summarySubtitle: {
      color: colors.mutedSoft,
      fontSize: 13,
      fontWeight: '500',
    },
    rows: {
      paddingBottom: 4,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingVertical: 5,
    },
    label: {
      width: 168,
      color: colors.mutedSoft,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    colon: {
      width: 12,
      color: colors.mutedSoft,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    value: {
      flex: 1,
      minWidth: 0,
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: '600',
      textAlign: 'right',
      lineHeight: 18,
    },
    totalRow: {
      marginTop: 14,
      paddingTop: 4,
      flexDirection: 'row',
      alignItems: 'center',
    },
    totalLabel: {
      width: 168,
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
    totalColon: {
      width: 12,
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
    totalValue: {
      flex: 1,
      minWidth: 0,
      color: colors.textPrimary,
      fontSize: 24,
      fontWeight: '700',
      textAlign: 'right',
    },
    bottomBar: {
      paddingHorizontal: 20,
      paddingTop: 8,
      backgroundColor: colors.pageAlt,
    },
    approvalSummary: {
      marginBottom: 12,
      gap: 4,
    },
    approvalSummaryTitle: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '700',
      lineHeight: 20,
    },
    approvalSummaryNote: {
      color: colors.muted,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    approvalSummaryAmount: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: '700',
      lineHeight: 26,
      marginTop: 2,
    },
    actions: {
      gap: 10,
    },
    actionButton: {
      minHeight: 52,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    receiptButton: {
      backgroundColor: '#63D690',
    },
    repeatButton: {
      backgroundColor: colors.white,
      borderWidth: 1.5,
      borderColor: colors.textPrimary,
    },
    actionLabel: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    receiptLabel: {
      // Sits on a fixed green fill — stay dark in both themes.
      color: colors.ink,
    },
    footer: {
      marginTop: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    kliqLogo: {
      width: 84,
      height: 30,
    },
    fastLogo: {
      width: 72,
      height: 40,
    },
    homeButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    homeIcon: {
      width: 22,
      height: 22,
    },
    missing: {
      color: colors.muted,
      fontSize: 15,
      fontWeight: '500',
      textAlign: 'center',
      marginTop: 40,
      paddingHorizontal: 24,
    },
  });
}
