import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    operationsHeaderSafe: {
      backgroundColor: colors.ink,
    },
    operationsHeader: {
      height: 62,
      alignItems: 'center',
      justifyContent: 'center',
    },
    operationsHeading: {
      color: colors.onInk,
      fontSize: 22,
      fontWeight: '600',
    },
    operationsListView: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    operationsList: {
      paddingHorizontal: 24,
      paddingTop: 18,
      paddingBottom: 12,
    },
    operationRow: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      paddingHorizontal: 13,
      borderRadius: 15,
      marginBottom: 10,
      backgroundColor: colors.white,
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 1,
    },
    operationLabel: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
    operationSpacer: {
      flex: 1,
    },
    newBadge: {
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 5,
      backgroundColor: colors.yellow,
    },
    newBadgeText: {
      color: colors.yellowInk,
      fontSize: 10,
      fontWeight: '700',
    },
    operationChevron: {
      color: colors.textPrimary,
      fontSize: 28,
      lineHeight: 30,
      marginLeft: 2,
    },
  });
}
