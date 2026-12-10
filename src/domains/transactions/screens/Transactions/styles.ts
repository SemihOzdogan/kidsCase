import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    body: { flex: 1 },
    listFlex: { flex: 1 },
    list: {
      paddingHorizontal: 16,
      paddingBottom: 28,
      paddingTop: 4,
      flexGrow: 1,
    },
    empty: {
      alignItems: 'center',
      paddingTop: 16,
      paddingBottom: 24,
      paddingHorizontal: 0,
    },
    emptyCard: {
      width: '100%',
      backgroundColor: colors.white,
      borderRadius: 24,
      alignItems: 'center',
      paddingTop: 28,
      paddingBottom: 28,
      paddingHorizontal: 24,
    },
    emptyArt: {
      width: 220,
      height: 150,
      marginBottom: 18,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '700',
      lineHeight: 24,
      textAlign: 'center',
      marginBottom: 8,
    },
    emptyCopy: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
      textAlign: 'center',
    },
  });
}
