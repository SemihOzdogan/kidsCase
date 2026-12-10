import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/app/navigation/types';

export interface ProfileDetailSkeletonProps {
  headerOffset: number;
}

export type ChildDetailScreenProps = NativeStackScreenProps<KidsStackParamList, 'ChildDetail'>;

export type DetailModal = 'confirmClose' | 'blockedClose' | 'confirmReopen' | null;
