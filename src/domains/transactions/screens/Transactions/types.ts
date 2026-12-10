import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/app/navigation/types';

export interface TransactionsSkeletonProps {
  contentTop?: number;
}

export type TransactionsScreenProps = NativeStackScreenProps<KidsStackParamList, 'Transactions'>;
