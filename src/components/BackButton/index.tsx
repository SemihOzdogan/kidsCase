import React from 'react';
import { Image, Pressable } from 'react-native';
import { styles } from './styles';

type Props = {
  onPress?: () => void;
  disabled?: boolean;
};

export function BackButton({ onPress, disabled }: Props) {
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
        source={require('../../assets/icons/back.png')}
        style={styles.icon}
        resizeMode="contain"
      />
    </Pressable>
  );
}
