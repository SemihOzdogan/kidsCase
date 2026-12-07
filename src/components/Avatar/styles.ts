import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { colors } from '../../theme';

export const styles = StyleSheet.create({
  circle: {
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
  },
  initials: {
    color: colors.ink,
    fontWeight: '800',
  },
  badge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: colors.greenDeep,
    borderWidth: 2,
    borderColor: colors.white,
  },
});

export function createAvatarSizeStyles(size: number): {
  root: ViewStyle;
  circle: ViewStyle;
  initials: TextStyle;
  badge: ViewStyle;
} {
  return {
    root: { width: size, height: size },
    circle: {
      width: size,
      height: size,
      borderRadius: size / 2,
    },
    initials: { fontSize: size * 0.34 },
    badge: {
      width: size * 0.34,
      height: size * 0.34,
      borderRadius: size * 0.17,
    },
  };
}
