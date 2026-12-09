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
