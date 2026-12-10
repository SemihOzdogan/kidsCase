import type { ComponentProps } from 'react';
import { MaterialIcons } from '@react-native-vector-icons/material-icons/static';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: ComponentProps<typeof MaterialIcons>['style'];
}
