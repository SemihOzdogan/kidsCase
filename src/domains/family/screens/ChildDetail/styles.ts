import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    scroll: { flex: 1 },
    content: { paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 },
    missing: {
      color: colors.muted,
      fontSize: 15,
      padding: 20,
    },
    summaryCard: {
      backgroundColor: colors.white,
      borderRadius: 20,
      padding: 10,
      marginBottom: 22,
    },
    summaryInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.mintSoft,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 12,
    },
    summaryCopy: { flex: 1, gap: 6, minWidth: 0 },
    iban: {
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: '700',
      lineHeight: 18,
    },
    balance: {
      color: colors.muted,
      fontSize: 14,
      fontWeight: '600',
    },
    sectionLabel: {
      color: colors.muted,
      fontSize: 13,
      fontWeight: '700',
      marginBottom: 10,
    },
    group: {
      backgroundColor: colors.white,
      borderRadius: 16,
      marginBottom: 22,
      overflow: 'hidden',
    },
    row: {
      minHeight: 54,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    rowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    rowLabel: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
      flex: 1,
      paddingRight: 12,
    },
    chevron: {
      color: colors.textPrimary,
      fontSize: 26,
      lineHeight: 28,
      fontWeight: '300',
    },
    footer: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 8,
      backgroundColor: colors.pageAlt,
    },
  });
}
