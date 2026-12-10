import type { StyleProp, ViewStyle } from 'react-native';

export interface SnackbarProps {
  visible: boolean;
  title: string;
  message: string;
  onDismiss: () => void;
  durationMs?: number;
  position?: 'top' | 'bottom' | 'inline';
  offset?: number;
  style?: StyleProp<ViewStyle>;
}
