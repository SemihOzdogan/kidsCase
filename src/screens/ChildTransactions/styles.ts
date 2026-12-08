import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    body: { flex: 1 },
    listFlex: { flex: 1 },
    list: { paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.white,
      borderRadius: 16,
      padding: 14,
      marginBottom: 10,
    },
    icon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.txIconBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copy: { flex: 1, gap: 3, minWidth: 0 },
    title: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
    subtitle: { color: colors.muted, fontSize: 12, fontWeight: '500' },
    meta: { alignItems: 'flex-end', gap: 4, flexShrink: 0, maxWidth: '38%' },
    date: { color: colors.mutedSoft, fontSize: 11, fontWeight: '500' },
    amount: { color: colors.expense, fontSize: 14, fontWeight: '700' },
    incomeAmount: { color: colors.textPrimary },
    empty: {
      alignItems: 'center',
      paddingTop: 56,
      paddingHorizontal: 20,
      gap: 10,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '800',
      textAlign: 'center',
    },
    emptyCopy: {
      color: colors.muted,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
    emptyCta: { marginTop: 12, minWidth: 180 },
  });
}
