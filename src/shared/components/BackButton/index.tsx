import React from 'react';
import { Image, Pressable } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { styles } from './styles';
import type { BackButtonProps } from './types';
export type { BackButtonProps } from './types';

export function BackButton({ onPress, disabled }: BackButtonProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Geri"
      hitSlop={12}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={styles.button}
    >
      <Image
        source={require('@/shared/assets/icons/back.png')}
        style={styles.icon}
        resizeMode="contain"
        tintColor={colors.textPrimary}
      />
    </Pressable>
  );
}
