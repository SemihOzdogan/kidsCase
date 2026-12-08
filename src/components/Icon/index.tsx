import React from 'react';
import type { ComponentProps } from 'react';
import { MaterialIcons } from '@react-native-vector-icons/material-icons/static';
import { useAppTheme } from '../../hooks/useAppTheme';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  style?: ComponentProps<typeof MaterialIcons>['style'];
};

export function Icon({ name, size = 22, color, style }: Props) {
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
