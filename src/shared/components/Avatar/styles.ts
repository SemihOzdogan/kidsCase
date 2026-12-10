import {
  StyleSheet,
  type ImageStyle,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    circle: {
      backgroundColor: '#222B45',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: colors.onInk,
      overflow: 'hidden',
    },
    placeholderCircle: {
      backgroundColor: colors.iconWash,
      borderColor: colors.onInk,
    },
    initials: {
      color: colors.onInk,
      fontWeight: '800',
    },
    badge: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      backgroundColor: colors.mintBright,
      borderWidth: 2,
      borderColor: colors.onInk,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}

export function createAvatarSizeStyles(size: number): {
  root: ViewStyle;
  circle: ViewStyle;
  image: ImageStyle;
  initials: TextStyle;
  badge: ViewStyle;
  badgeIcon: ImageStyle;
} {
  const badgeSize = Math.max(Math.round(size * 0.34), Math.min(14, size));
  const iconSize = Math.max(Math.round(badgeSize * 0.48), 7);

  return {
    root: { width: size, height: size },
    circle: {
      width: size,
      height: size,
      borderRadius: size / 2,
    },
    image: {
      width: size,
      height: size,
    },
    initials: { fontSize: size * 0.34 },
    badge: {
      width: badgeSize,
      height: badgeSize,
      borderRadius: badgeSize / 2,
    },
    badgeIcon: {
      width: iconSize,
      height: iconSize,
    },
  };
}
