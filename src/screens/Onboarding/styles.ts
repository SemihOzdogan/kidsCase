import { Platform, StyleSheet } from 'react-native';
import { ms } from '../../layout';
import { colors } from '../../theme';

export function createStyles(windowWidth: number) {
  const pad = ms(16, 0.5, windowWidth);
  const pillHeight = ms(40, 0.35, windowWidth);
  const pillWidth = ms(148, 0.35, windowWidth);
  // Android: elevated scroll children paint above absolute headers — keep cards flat
  const cardElevation = Platform.OS === 'android' ? 0 : 2;

  return StyleSheet.create({
    page: { flex: 1, backgroundColor: '#F4F5F8' },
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
      borderRadius: 28,
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 22,
      marginBottom: 18,
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.05,
      shadowRadius: 16,
      elevation: cardElevation,
    },
    heroArt: {
      alignSelf: 'center',
      width: '72%',
      maxWidth: 240,
      height: ms(168, 0.4, windowWidth),
      marginBottom: 12,
    },
    segmentRow: {
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
    },
    segmentPill: {
      width: pillWidth,
      height: pillHeight,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentPillActive: {
      backgroundColor: colors.ink,
    },
    segmentPillIdle: {
      backgroundColor: colors.white,
      borderWidth: 1.5,
      borderColor: colors.ink,
    },
    segmentIcon: {
      width: ms(24, 0.3, windowWidth),
      height: ms(24, 0.3, windowWidth),
    },
    title: {
      color: colors.ink,
      fontSize: 22,
      fontWeight: '800',
      lineHeight: 28,
      textAlign: 'center',
      marginBottom: 10,
      paddingHorizontal: 6,
    },
    description: {
      color: '#6E7585',
      fontSize: 14,
      lineHeight: 21,
      textAlign: 'center',
      paddingHorizontal: 4,
    },
    sectionLabel: {
      color: '#6E7585',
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
      color: colors.ink,
      fontSize: 17,
      fontWeight: '800',
      textAlign: 'center',
      marginBottom: 8,
    },
    emptyCopy: {
      color: '#6E7585',
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
    },
    footerBar: {
      paddingHorizontal: pad,
      paddingTop: 10,
      paddingBottom: 8,
      backgroundColor: '#F4F5F8',
      zIndex: 1,
      elevation: 1,
    },
  });
}
