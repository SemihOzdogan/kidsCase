import type { StyleProp, ViewStyle } from 'react-native';

export interface MoneyInputProps {
  label: string;
  value: string;
  onChangeValue: (formatted: string) => void;
  style?: StyleProp<ViewStyle>;
  editable?: boolean;
  accessibilityLabel?: string;
  labelSurfaceColor?: string;
}
