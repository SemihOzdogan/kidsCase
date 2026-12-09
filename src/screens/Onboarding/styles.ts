import { Platform, StyleSheet } from 'react-native';
import { ms } from '../../layout';
import type { ColorTokens } from '../../theme';

export function createStyles(windowWidth: number, colors: ColorTokens) {
  const pad = ms(16, 0.5, windowWidth);
  const pillHeight = ms(40, 0.35, windowWidth);
  // Android: elevated scroll children paint above absolute headers — keep cards flat
  const cardElevation = Platform.OS === 'android' ? 0 : 2;

  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.page },
    scrollShell: {
      flex: 1,
      zIndex: 0,
      elevation: 0,
      overflow: 'hidden',
    },
    scroll: { flex: 1 },
    scrollContent: {
      paddingHorizontal: pad,
      paddingBottom: 24,
    },
    heroCard: {
      backgroundColor: colors.white,
      borderRadius: 24,
      paddingHorizontal: 12,
      paddingTop: 20,
      paddingBottom: 24,
      marginBottom: 18,
      alignItems: 'center',
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.05,
      shadowRadius: 16,
      elevation: cardElevation,
    },
    heroArt: {
      width: '70%',
      maxWidth: 220,
      height: ms(210, 0.4, windowWidth),
      marginBottom: 18,
    },
    segmentRow: {
      alignSelf: 'stretch',
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 20,
    },
    segmentPill: {
      flex: 1,
      alignSelf: 'stretch',
      height: pillHeight,
      borderRadius: 999,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentPillActive: {
      backgroundColor: colors.ink,
      borderColor: colors.ink,
    },
    segmentPillIdle: {
      backgroundColor: colors.white,
      borderColor: colors.textPrimary,
    },
    segmentIcon: {
      width: ms(24, 0.3, windowWidth),
      height: ms(24, 0.3, windowWidth),
    },
    title: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '700',
      lineHeight: 24,
      textAlign: 'left',
      marginBottom: 8,
      alignSelf: 'stretch',
    },
    description: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
      textAlign: 'left',
      alignSelf: 'stretch',
    },
    sectionLabel: {
      color: colors.muted,
      fontSize: 13,
      fontWeight: '700',
      marginBottom: 10,
      marginLeft: 4,
    },
    emptyCard: {
      backgroundColor: colors.white,
      borderRadius: 24,
      paddingTop: 18,
      paddingBottom: 20,
      paddingHorizontal: 24,
      alignItems: 'center',
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.05,
      shadowRadius: 16,
      elevation: cardElevation,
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
    footerBar: {
      paddingHorizontal: pad,
      paddingTop: 10,
      paddingBottom: 8,
      backgroundColor: colors.page,
      zIndex: 200,
      elevation: 8,
    },
  });
}
