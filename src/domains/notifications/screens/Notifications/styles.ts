import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    body: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    headerSafe: {
      backgroundColor: colors.ink,
    },
    header: {
      height: 62,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 8,
    },
    backButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backIcon: {
      width: 22,
      height: 16,
    },
    heading: {
      color: colors.onInk,
      fontSize: 22,
      fontWeight: '600',
    },
    headerSide: {
      minWidth: 40,
      height: 40,
    },
    clearAllButton: {
      minWidth: 40,
      height: 40,
      paddingHorizontal: 6,
      alignItems: 'center',
      justifyContent: 'center',
    },
    clearAllText: {
      color: colors.onInk,
      fontSize: 13,
      fontWeight: '600',
      opacity: 0.9,
    },
    list: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 18,
      paddingBottom: 24,
    },
    emptyContent: {
      flexGrow: 1,
    },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
      minHeight: 280,
    },
    emptyText: {
      color: colors.muted,
      fontSize: 15,
      fontWeight: '500',
      textAlign: 'center',
      lineHeight: 22,
    },
    footerLoader: {
      paddingVertical: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    footerSpacer: {
      height: 12,
    },
    swipeWrap: {
      marginBottom: 10,
      position: 'relative',
    },
    deleteRail: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: 0,
      width: 84,
      justifyContent: 'center',
      alignItems: 'center',
    },
    deleteAction: {
      flex: 1,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      borderRadius: 16,
      backgroundColor: colors.danger,
    },
    deleteLabel: {
      color: colors.onInk,
      fontSize: 12,
      fontWeight: '700',
    },
    row: {
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 14,
      gap: 6,
      borderWidth: 1,
    },
    rowUnread: {
      backgroundColor: colors.white,
      borderColor: colors.mintBright,
    },
    rowRead: {
      backgroundColor: colors.pageAlt,
      borderColor: colors.border,
    },
    rowTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      flexShrink: 0,
    },
    statusDotUnread: {
      backgroundColor: colors.danger,
    },
    statusDotRead: {
      backgroundColor: colors.mutedSoft,
    },
    title: {
      flex: 1,
      color: colors.muted,
      fontSize: 14,
      fontWeight: '600',
    },
    titleUnread: {
      color: colors.textPrimary,
      fontWeight: '800',
    },
    badge: {
      flexShrink: 0,
      overflow: 'hidden',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: colors.iconWash,
      color: colors.muted,
      fontSize: 10,
      fontWeight: '700',
    },
    badgeUnread: {
      backgroundColor: colors.dangerSoft,
      color: colors.danger,
    },
    bodyText: {
      color: colors.mutedSoft,
      fontSize: 12,
      lineHeight: 18,
      paddingLeft: 16,
    },
    bodyTextUnread: {
      color: colors.muted,
    },
    time: {
      color: colors.mutedSoft,
      fontSize: 11,
      marginTop: 2,
      paddingLeft: 16,
    },
  });
}
