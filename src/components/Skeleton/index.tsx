import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';

type Props = {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

export function Skeleton({
  width = '100%',
  height = 14,
  radius = 8,
  style,
}: Props) {
  const { colors, isDark } = useAppTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => {
      animation.stop();
    };
  }, [opacity]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        bone: {
          backgroundColor: isDark ? colors.iconWash : colors.border,
        },
      }),
    [colors.border, colors.iconWash, isDark],
  );

  return (
    <Animated.View
      style={[
        styles.bone,
        { width, height, borderRadius: radius, opacity },
        style,
      ]}
    />
  );
}
