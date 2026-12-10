import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/navigation/types';

export interface TransactionsSkeletonProps {
  /** Extra top padding when header is overlaid. */
  contentTop?: number;
}

export type TransactionsScreenProps = NativeStackScreenProps<KidsStackParamList, 'Transactions'>;
