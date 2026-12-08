import React from 'react';
import type { ComponentProps } from 'react';
import { MaterialIcons } from '@react-native-vector-icons/material-icons/static';
import { colors } from '../../theme';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  style?: ComponentProps<typeof MaterialIcons>['style'];
};

/**
 * App-wide Material Icons wrapper (react-native-vector-icons).
 * Uses `/static` so the TTF is linked at build time (bare RN).
 */
export function Icon({
  name,
  size = 22,
  color = colors.ink,
  style,
}: Props) {
  return <MaterialIcons name={name} size={size} color={color} style={style} />;
}
