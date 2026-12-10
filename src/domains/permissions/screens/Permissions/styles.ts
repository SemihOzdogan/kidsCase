import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    missing: { color: colors.muted, padding: 20 },
    snackbarSafe: {
      backgroundColor: colors.pageAlt,
    },
    snackbarSlot: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 10,
    },
    segmentWrap: {
      paddingHorizontal: 16,
      paddingBottom: 8,
      backgroundColor: colors.pageAlt,
    },
    segmentWrapAfterSnackbar: {
      paddingTop: 0,
    },
    segment: {
      backgroundColor: colors.green,
      borderRadius: 14,
      padding: 4,
      flexDirection: 'row',
    },
    segmentItem: {
      flex: 1,
      minHeight: 36,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    segmentItemActive: { backgroundColor: colors.white },
    segmentText: {
      color: colors.onInk,
      fontSize: 12,
      fontWeight: '700',
      textAlign: 'center',
    },
    segmentTextActive: { color: colors.textPrimary },
    tabHost: {
      flex: 1,
    },
    tabPane: {
      flex: 1,
    },
    tabPaneHidden: {
      display: 'none',
    },
    footer: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 8,
      backgroundColor: colors.pageAlt,
    },
  });
}
