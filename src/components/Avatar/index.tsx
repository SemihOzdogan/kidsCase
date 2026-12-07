import React from 'react';
import { View } from 'react-native';
import { Text } from '../AppText';
import { createAvatarSizeStyles, styles } from './styles';

type Props = {
  name: string;
  size?: number;
  showBadge?: boolean;
};

export function Avatar({ name, size = 48, showBadge = false }: Props) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const sizeStyles = createAvatarSizeStyles(size);

  return (
    <View style={sizeStyles.root}>
      <View style={[styles.circle, sizeStyles.circle]}>
        <Text style={[styles.initials, sizeStyles.initials]}>{initials}</Text>
      </View>
      {showBadge ? <View style={[styles.badge, sizeStyles.badge]} /> : null}
    </View>
  );
}
