import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    body: { flex: 1 },
    listFlex: { flex: 1 },
    list: { paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 },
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
