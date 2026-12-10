import { StyleSheet } from 'react-native';
import { ms, sp } from '@/shared/layout';
import type { ColorTokens } from '@/shared/theme';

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

export function createPromoSliderStyles(
  width: number,
  colors: ColorTokens,
) {
  const promoHeight = Math.max(ms(136, 0.45, width), width < 360 ? 128 : 136);
  const artSize = Math.min(
    Math.round(promoHeight * 0.96),
    Math.round(width * 0.3),
  );

  return StyleSheet.create({
    slider: {
      borderRadius: ms(20, 0.5, width),
      overflow: 'hidden',
      alignSelf: 'stretch',
    },
    card: {
      minHeight: promoHeight,
      height: promoHeight,
      borderRadius: ms(20, 0.5, width),
      overflow: 'hidden',
      backgroundColor: colors.promoMid,
    },
    content: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: ms(4, 0.5, width),
      paddingRight: ms(14, 0.5, width),
      paddingTop: ms(12, 0.5, width),
      paddingBottom: ms(10, 0.5, width),
      minWidth: 0,
    },
    artWrap: {
      width: artSize,
      height: promoHeight,
      marginTop: -ms(12, 0.5, width),
      marginBottom: -ms(10, 0.5, width),
      justifyContent: 'flex-end',
      alignItems: 'flex-start',
      zIndex: 1,
    },
    art: {
      width: artSize,
      height: artSize,
    },
    copy: {
      flex: 1,
      paddingLeft: ms(2, 0.5, width),
      paddingRight: ms(36, 0.5, width),
      gap: 3,
      minWidth: 0,
      justifyContent: 'center',
    },
    eyebrowRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: ms(6, 0.5, width),
      marginBottom: 2,
    },
    eyebrowIcon: {
      width: ms(14, 0.4, width),
      height: ms(14, 0.4, width),
    },
    eyebrow: {
      color: colors.onInk,
      fontSize: sp(11, width),
      fontWeight: '600',
      flexShrink: 1,
    },
    title: {
      color: colors.onInk,
      fontSize: sp(15, width),
      fontWeight: '800',
      lineHeight: sp(19, width),
    },
    description: {
      color: colors.onInk,
      fontSize: sp(11, width),
      lineHeight: sp(15, width),
      fontWeight: '500',
      marginTop: 1,
      opacity: 0.96,
    },
    arrow: {
      position: 'absolute',
      right: ms(12, 0.5, width),
      top: ms(12, 0.5, width),
      width: ms(30, 0.5, width),
      height: ms(30, 0.5, width),
      borderRadius: ms(15, 0.5, width),
      backgroundColor: colors.green,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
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
