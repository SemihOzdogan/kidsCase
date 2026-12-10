import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/app/navigation/types';

export type CardsScreenProps = NativeStackScreenProps<KidsStackParamList, 'Cards'>;

export interface CardViewModel {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  brand: string;
  isMember: boolean;
  maskedCardNumber: string;
  cardStatus: string;
  dailyLimit: number;
  onPress?: () => void;
}
