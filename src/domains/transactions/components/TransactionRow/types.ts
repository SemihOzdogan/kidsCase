import type { StyleProp, ViewStyle } from 'react-native';
import type { TransactionIconKind } from '@/domains/transactions/components/TransactionDirectionIcon/types';

export interface TransactionRowProps {
  category: string;
  title: string;
  date: string;
  amountInKurus: number;
  icon?: TransactionIconKind | string | null;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}
