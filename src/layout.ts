import { Dimensions, PixelRatio } from 'react-native';

/** Figma phone frame reference width */
const BASE_WIDTH = 375;

export function screenWidth() {
  return Dimensions.get('window').width;
}

export function screenHeight() {
  return Dimensions.get('window').height;
}

/** Linear scale from design width */
export function scale(size: number, width = screenWidth()) {
  return (width / BASE_WIDTH) * size;
}

/**
 * Soft scale — keeps design proportions without exploding on tablets
 * or collapsing too hard on small phones.
 */
export function ms(size: number, factor = 0.45, width = screenWidth()) {
  const scaled = size + (scale(size, width) - size) * factor;
  const min = size * 0.82;
  const max = size * 1.18;
  return Math.min(Math.max(scaled, min), max);
}

export function sp(size: number, width = screenWidth()) {
  return PixelRatio.roundToNearestPixel(ms(size, 0.4, width));
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function contentWidth(horizontalPadding = 16, width = screenWidth()) {
  return Math.max(width - horizontalPadding * 2, 280);
}

export function isCompactWidth(width = screenWidth()) {
  return width < 360;
}
