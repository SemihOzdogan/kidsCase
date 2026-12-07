import { StyleSheet } from 'react-native';
import { ms, sp } from '../../layout';
import { colors } from '../../theme';

export const styles = StyleSheet.create({
  gradientImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
});

export function createPromoSliderStyles(width: number) {
  const promoHeight = Math.max(ms(122, 0.5, width), width < 360 ? 112 : 122);

  return StyleSheet.create({
    slider: {
      borderRadius: ms(18, 0.5, width),
      overflow: 'hidden',
      alignSelf: 'stretch',
    },
    card: {
      minHeight: promoHeight,
      height: promoHeight,
      borderRadius: ms(18, 0.5, width),
      overflow: 'hidden',
      backgroundColor: colors.promoMid,
    },
    content: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: ms(10, 0.5, width),
      paddingRight: ms(12, 0.5, width),
      paddingVertical: ms(10, 0.5, width),
      gap: ms(8, 0.5, width),
      minWidth: 0,
    },
    copy: {
      flex: 1,
      paddingRight: ms(32, 0.5, width),
      gap: 2,
      minWidth: 0,
      justifyContent: 'center',
    },
    eyebrowRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: ms(6, 0.5, width),
      marginBottom: 1,
    },
    eyebrowIcon: {
      width: ms(12, 0.5, width),
      height: ms(12, 0.5, width),
      borderRadius: ms(2, 0.5, width),
      borderWidth: 1.2,
      borderColor: 'rgba(255,255,255,0.95)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    eyebrowIconInner: {
      width: ms(5, 0.5, width),
      height: ms(1.5, 0.5, width),
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderRadius: 1,
    },
    eyebrow: {
      color: colors.white,
      fontSize: sp(11, width),
      fontWeight: '600',
      flexShrink: 1,
    },
    title: {
      color: colors.white,
      fontSize: sp(13, width),
      fontWeight: '800',
      lineHeight: sp(16, width),
    },
    description: {
      color: colors.white,
      fontSize: sp(10, width),
      lineHeight: sp(13, width),
      fontWeight: '500',
      marginTop: 1,
      opacity: 0.95,
    },
    arrow: {
      position: 'absolute',
      right: ms(12, 0.5, width),
      top: ms(12, 0.5, width),
      width: ms(28, 0.5, width),
      height: ms(28, 0.5, width),
      borderRadius: ms(14, 0.5, width),
      backgroundColor: colors.green,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
    },
    arrowText: {
      color: colors.ink,
      fontSize: sp(18, width),
      lineHeight: sp(20, width),
      fontWeight: '700',
    },
    dots: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: ms(8, 0.5, width),
      marginTop: ms(10, 0.5, width),
      marginBottom: ms(20, 0.5, width),
    },
    dot: {
      width: ms(8, 0.5, width),
      height: ms(8, 0.5, width),
      borderRadius: ms(4, 0.5, width),
      backgroundColor: '#D5D5DA',
    },
    activeDot: {
      backgroundColor: colors.green,
    },
  });
}

export function createPromoIllustrationStyle(width: number) {
  const size = Math.min(ms(96, 0.5, width), width * 0.24);
  return { width: size, height: size };
}
