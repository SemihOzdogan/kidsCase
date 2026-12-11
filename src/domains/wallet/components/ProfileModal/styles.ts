import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(16, 30, 38, 0.48)',
    },
    backdropHit: {
      flex: 1,
    },
    sheet: {
      backgroundColor: colors.sheet,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      overflow: 'hidden',
      maxHeight: '63%',
      shadowColor: colors.cardShadow,
      shadowOpacity: 0.22,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: -8 },
      elevation: 18,
    },
    hero: {
      backgroundColor: colors.ink,
      alignItems: 'center',
      paddingTop: 4,
      paddingBottom: 28,
      paddingHorizontal: 20,
      position: 'relative',
    },
    heroChrome: {
      alignSelf: 'stretch',
    },
    handleHit: {
      alignSelf: 'stretch',
      alignItems: 'center',
      paddingTop: 2,
      paddingBottom: 8,
      marginBottom: 2,
    },
    handle: {
      width: 48,
      height: 5,
      borderRadius: 3,
      backgroundColor: 'rgba(255,255,255,0.35)',
    },
    signOutHero: {
      position: 'absolute',
      top: 14,
      right: 14,
      zIndex: 2,
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255,255,255,0.12)',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: 'rgba(255,255,255,0.22)',
    },
    signOutHeroPressed: {
      backgroundColor: 'rgba(255,255,255,0.22)',
    },
    signOutHeroDisabled: {
      opacity: 0.55,
    },
    avatarRing: {
      width: 76,
      height: 76,
      borderRadius: 38,
      backgroundColor: 'rgba(255,255,255,0.16)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    avatar: {
      width: 66,
      height: 66,
      borderRadius: 33,
      backgroundColor: colors.onInk,
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.9)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarInitials: {
      color: '#242A46',
      fontSize: 24,
      fontWeight: '800',
    },
    name: {
      color: colors.onInk,
      fontSize: 20,
      fontWeight: '800',
      textAlign: 'center',
    },
    tenantLabel: {
      marginTop: 4,
      color: 'rgba(255,255,255,0.72)',
      fontSize: 13,
      fontWeight: '600',
      textAlign: 'center',
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 999,
      marginTop: 8,
    },
    badgeActive: {
      backgroundColor: 'rgba(255,255,255,0.12)',
    },
    badgeInactive: {
      backgroundColor: 'rgba(255,255,255,0.08)',
    },
    badgeDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    badgeDotActive: {
      backgroundColor: colors.green,
    },
    badgeDotInactive: {
      backgroundColor: 'rgba(255,255,255,0.45)',
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '700',
    },
    badgeTextActive: {
      color: 'rgba(255,255,255,0.9)',
    },
    badgeTextInactive: {
      color: 'rgba(255,255,255,0.65)',
    },
    body: {
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 4,
    },
    panel: {
      backgroundColor: colors.white,
      borderRadius: 20,
      paddingHorizontal: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.border,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
    },
    rowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    rowCopy: {
      flex: 1,
      gap: 3,
    },
    rowLabel: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
    },
    rowValue: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '700',
    },
    copyChip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: colors.iconWash,
    },
    copyChipText: {
      color: colors.textPrimary,
      fontSize: 11,
      fontWeight: '700',
    },
    shareChip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      backgroundColor: colors.mintSoft,
    },
    shareChipText: {
      color: colors.darkGreen,
      fontSize: 11,
      fontWeight: '700',
    },
    footer: {
      paddingHorizontal: 20,
      paddingTop: 10,
    },
    closeButton: {
      marginTop: 0,
    },
  });
}
