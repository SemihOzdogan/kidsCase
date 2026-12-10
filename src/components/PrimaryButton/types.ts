import type { ViewStyle } from 'react-native';

export interface PrimaryButtonProps {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'dangerOutline' | 'outline';
  style?: ViewStyle;
}
