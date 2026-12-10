import { StyleSheet } from 'react-native';
import { fonts, type ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    listView: { flex: 1 },
    list: { paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.white,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 14,
      marginBottom: 10,
      borderWidth: 1.5,
      borderColor: 'transparent',
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 2,
    },
    cardSelected: {
      borderColor: colors.green,
      backgroundColor: colors.mintSoft,
    },
    cardCopy: { flex: 1, gap: 2, minWidth: 0 },
    name: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    meta: {
      color: colors.muted,
      fontSize: 12,
      fontFamily: fonts.regular,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      backgroundColor: colors.white,
    },
    checkboxSelected: {
      borderColor: colors.green,
      backgroundColor: colors.green,
    },
    empty: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 40,
      paddingHorizontal: 28,
      flexGrow: 1,
    },
    emptyCopy: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
    },
    footer: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 8,
      backgroundColor: colors.pageAlt,
      zIndex: 2,
    },
  });
}
