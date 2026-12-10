import type { ImageStyle, StyleProp } from 'react-native';

export type TransactionIconKind =
  | 'incoming'
  | 'outgoing'
  | 'card'
  | 'bank'
  | 'fast';

export interface TransactionDirectionIconProps {
  income?: boolean;
  kind?: TransactionIconKind | string | null;
  size?: number;
  style?: StyleProp<ImageStyle>;
}
