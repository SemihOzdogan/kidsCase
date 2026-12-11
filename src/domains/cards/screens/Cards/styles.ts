import { StyleSheet } from 'react-native';
import { fonts, type ColorTokens } from '@/shared/theme';

const CARD_GREEN = '#00D67D';
const CARD_GREEN_DEEP = '#00B86C';
const CARD_MUTED = '#8B95A5';
const CARD_MUTED_DEEP = '#6E7888';
const CHIP = '#F0E0A0';
const MC_RED = '#F00010';
const MC_ORANGE = '#F09000';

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
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    heading: {
      color: colors.onInk,
      fontSize: 22,
      fontWeight: '600',
      fontFamily: fonts.semiBold,
      textAlign: 'center',
    },
    /** Top rubber-band fill under dark header. */
    headerOverscrollFill: {
      position: 'absolute',
      top: -320,
      left: 0,
      right: 0,
      height: 320,
      backgroundColor: colors.ink,
    },
    list: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    content: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 20,
      gap: 18,
    },
    sectionLabel: {
      color: colors.muted,
      fontSize: 13,
      fontWeight: '700',
      fontFamily: fonts.bold,
      marginBottom: -6,
    },
    cardShell: {
      borderRadius: 22,
      shadowColor: colors.cardShadow,
      shadowOpacity: 0.22,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 5,
    },
    cardItem: {
      width: '100%',
      aspectRatio: 1.68,
      borderRadius: 22,
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 14,
      overflow: 'hidden',
      backgroundColor: CARD_GREEN,
    },
    cardItemInactive: {
      backgroundColor: CARD_MUTED,
    },
    cardGlow: {
      position: 'absolute',
      width: 180,
      height: 180,
      borderRadius: 90,
      backgroundColor: 'rgba(255,255,255,0.16)',
    },
    cardGlowTop: {
      top: -70,
      right: -40,
    },
    cardGlowBottom: {
      bottom: -90,
      left: -50,
      backgroundColor: 'rgba(0,0,0,0.12)',
    },
    cardGlowInactiveTop: {
      backgroundColor: 'rgba(255,255,255,0.1)',
    },
    cardGlowInactiveBottom: {
      backgroundColor: 'rgba(0,0,0,0.08)',
    },
    cardEdge: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 6,
      backgroundColor: CARD_GREEN_DEEP,
      opacity: 0.55,
    },
    cardEdgeInactive: {
      backgroundColor: CARD_MUTED_DEEP,
    },
    cardTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 1,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    brandMark: {
      width: 18,
      height: 18,
      borderRadius: 5,
      backgroundColor: colors.mintBright,
      borderWidth: 2,
      borderColor: 'rgba(255,255,255,0.85)',
    },
    cardBrand: {
      color: colors.onInk,
      fontSize: 15,
      fontWeight: '700',
      fontFamily: fonts.bold,
      letterSpacing: 0.2,
    },
    statusPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: 'rgba(255,255,255,0.22)',
    },
    statusPillInactive: {
      backgroundColor: 'rgba(255,255,255,0.16)',
    },
    cardStatusDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.onInk,
    },
    cardStatusDotInactive: {
      backgroundColor: 'rgba(255,255,255,0.55)',
    },
    cardStatus: {
      color: colors.onInk,
      fontSize: 10,
      fontWeight: '700',
      fontFamily: fonts.bold,
      letterSpacing: 0.5,
    },
    chip: {
      marginTop: 20,
      width: 42,
      height: 32,
      borderRadius: 6,
      backgroundColor: CHIP,
      paddingHorizontal: 5,
      paddingVertical: 6,
      justifyContent: 'space-between',
      zIndex: 1,
    },
    chipLine: {
      height: 1.5,
      borderRadius: 1,
      backgroundColor: 'rgba(120, 100, 40, 0.35)',
    },
    chipLineMid: {
      width: '70%',
    },
    cardMid: {
      flex: 1,
      justifyContent: 'flex-end',
      gap: 6,
      paddingBottom: 2,
      paddingRight: 56,
      zIndex: 1,
    },
    cardNumber: {
      color: colors.onInk,
      fontSize: 18,
      fontWeight: '700',
      fontFamily: fonts.bold,
      letterSpacing: 1.6,
    },
    holderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minWidth: 0,
    },
    cardName: {
      color: colors.onInk,
      fontSize: 14,
      fontWeight: '700',
      fontFamily: fonts.bold,
      flex: 1,
      flexShrink: 1,
      minWidth: 0,
    },
    limitChip: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      marginTop: 2,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: 'rgba(0,0,0,0.16)',
    },
    cardLimit: {
      color: 'rgba(255,255,255,0.92)',
      fontSize: 11,
      fontWeight: '600',
      fontFamily: fonts.semiBold,
      flexShrink: 1,
    },
    mastercard: {
      position: 'absolute',
      right: 18,
      bottom: 16,
      width: 48,
      height: 30,
      zIndex: 1,
    },
    mcCircle: {
      position: 'absolute',
      top: 0,
      width: 30,
      height: 30,
      borderRadius: 15,
    },
    mcRed: {
      left: 0,
      backgroundColor: MC_RED,
    },
    mcOrange: {
      left: 18,
      backgroundColor: MC_ORANGE,
    },
    empty: {
      marginTop: 40,
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 28,
      borderRadius: 20,
      backgroundColor: colors.white,
      gap: 10,
      shadowColor: colors.cardShadow,
      shadowOpacity: 0.06,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 3 },
      elevation: 2,
    },
    emptyArt: {
      width: 88,
      height: 120,
      marginBottom: 4,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '800',
      fontFamily: fonts.extraBold,
      textAlign: 'center',
    },
    emptyCopy: {
      color: colors.muted,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      fontFamily: fonts.regular,
    },

  });
}
