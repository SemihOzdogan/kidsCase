import { StyleSheet } from 'react-native';
import { fonts, type ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    listView: { flex: 1 },
    list: { paddingHorizontal: 20, paddingBottom: 24, flexGrow: 1 },
    sectionLabel: {
      color: colors.muted,
      fontSize: 13,
      fontWeight: '700',
      marginBottom: 12,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: 16,
      marginBottom: 10,
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 2,
      overflow: 'hidden',
    },
    cardExpanded: {
      shadowOpacity: 0.12,
      elevation: 3,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 14,
      paddingVertical: 14,
    },
    cardCopy: { flex: 1, gap: 2, minWidth: 0 },
    name: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    /** Trailing cluster: badge a touch below optical center, arrow stays mid. */
    trailing: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      flexShrink: 0,
    },
    pendingBadge: {
      backgroundColor: colors.border,
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 8,
      flexShrink: 0,
    },
    pendingBadgeText: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '700',
      fontFamily: fonts.bold,
    },
    closedBadge: {
      backgroundColor: colors.dangerSoft,
    },
    closedBadgeText: {
      color: colors.danger,
    },
    balance: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: '400',
      fontFamily: fonts.regular,
    },
    arrowRight: {
      width: 18,
      height: 18,
      flexShrink: 0,
    },
    arrowExpanded: {
      transform: [{ rotate: '90deg' }],
    },
    cardBody: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingHorizontal: 14,
      paddingTop: 12,
      paddingBottom: 14,
      gap: 10,
    },
    pendingHint: {
      color: colors.muted,
      fontSize: 12,
      lineHeight: 18,
      fontFamily: fonts.regular,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
    },
    detailLabel: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
      fontFamily: fonts.semiBold,
      flexShrink: 0,
    },
    detailValue: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: '600',
      fontFamily: fonts.semiBold,
      textAlign: 'right',
      flex: 1,
    },
    actionRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 4,
    },
    actionButton: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.mintSoft,
    },
    actionButtonText: {
      color: colors.darkGreen,
      fontSize: 13,
      fontWeight: '700',
      fontFamily: fonts.bold,
    },
    actionButtonDanger: {
      backgroundColor: colors.dangerSoft,
    },
    actionButtonDangerText: {
      color: colors.danger,
    },
    empty: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 40,
      paddingHorizontal: 28,
      flexGrow: 1,
    },
    emptyArt: {
      width: 132,
      height: 132,
      marginBottom: 14,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '800',
      textAlign: 'center',
      marginBottom: 8,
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
