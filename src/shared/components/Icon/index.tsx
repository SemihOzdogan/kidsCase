import React from 'react';
import { MaterialIcons } from '@react-native-vector-icons/material-icons/static';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { IconProps } from './types';
export type { IconName, IconProps } from './types';

export function Icon({ name, size = 22, color, style }: IconProps) {
  const { colors } = useAppTheme();
  return (
    <MaterialIcons
      name={name}
      size={size}
      color={color ?? colors.textPrimary}
      style={style}
    />
  );
}
