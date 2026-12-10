import React, { useEffect, useMemo, useRef } from 'react';
import { Animated } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from './styles';
import type { SkeletonProps } from './types';
export type { SkeletonProps } from './types';

export function Skeleton({
  width = '100%',
  height = 14,
  radius = 8,
  style,
}: SkeletonProps) {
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
    () => createStyles(colors, isDark),
    [colors, isDark],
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
