import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    operationsPage: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    operationsBody: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    operationsLoading: {
      paddingTop: 72,
    },
  });
}
