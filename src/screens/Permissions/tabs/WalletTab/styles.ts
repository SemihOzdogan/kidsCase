import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../../../theme';

export function createSwitchColors(colors: ColorTokens) {
  return {
    /** Off track — darker than page/card so passive state reads clearly. */
    trackFalse: '#9AA3B2',
    trackTrue: colors.green,
    thumb: colors.onInk,
    thumbOff: '#F4F5F7',
  } as const;
}

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    content: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 24,
    },
    sectionLabel: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '700',
      marginBottom: 10,
    },
    group: {
      backgroundColor: colors.white,
      borderRadius: 16,
      overflow: 'hidden',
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
    rowDescription: { color: colors.muted, fontSize: 12, lineHeight: 16 },
    moneyInput: {
      marginHorizontal: 16,
      marginTop: 2,
      marginBottom: 14,
    },
    moneyInputSpaced: {
      marginBottom: 8,
    },
  });
}
