import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    dock: {
      backgroundColor: colors.pageAlt,
      zIndex: 20,
    },
    bottomNav: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-around',
      backgroundColor: colors.white,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingTop: 12,
      overflow: 'hidden',
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: -6 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 14,
    },
    navItem: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 5,
      paddingTop: 2,
      minWidth: 0,
    },
    navLabel: {
      color: colors.navInactive,
      fontSize: 12,
      fontWeight: '500',
      textAlign: 'center',
    },
    navSelected: {
      color: colors.navActive,
      fontWeight: '700',
    },
  });
}
