import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createSwitchColors(colors: ColorTokens) {
  return {
    trackFalse: '#9AA3B2',
    trackTrue: colors.green,
    thumb: colors.onInk,
    thumbOff: '#F4F5F7',
  } as const;
}

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 24,
      flexGrow: 1,
    },
    sectionLabel: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 10,
    },
    sectionSpaced: {
      marginTop: 18,
    },
    group: {
      backgroundColor: colors.white,
      borderRadius: 16,
      overflow: 'hidden',
    },
    cardSummary: {
      backgroundColor: colors.white,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 18,
    },
    cardThumb: {
      width: 36,
      height: 52,
      borderRadius: 6,
    },
    cardSummaryMain: {
      flex: 1,
      minWidth: 0,
      gap: 2,
    },
    cardName: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    cardMasked: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '500',
    },
    cardSummaryMeta: {
      alignItems: 'flex-end',
      gap: 6,
      flexShrink: 1,
      maxWidth: '42%',
    },
    cardAmount: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '700',
      flexShrink: 1,
    },
    statusBadge: {
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    statusBadgeActive: {
      backgroundColor: `${colors.link}24`,
    },
    statusBadgePassive: {
      backgroundColor: colors.sheet,
    },
    statusBadgeText: {
      fontSize: 11,
      fontWeight: '700',
    },
    statusBadgeTextActive: {
      color: colors.link,
    },
    statusBadgeTextPassive: {
      color: colors.muted,
    },
    spendingLimitWrap: {
      marginBottom: 4,
    },
    spendingLimitCard: {
      backgroundColor: colors.white,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 16,
    },
    row: {
      minHeight: 56,
      paddingHorizontal: 16,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    rowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    rowCopy: { flex: 1, gap: 4 },
    rowTitle: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  });
}
