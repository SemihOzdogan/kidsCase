import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type {
  KidsStackParamList,
  MainTabParamList,
} from '@/app/navigation/types';

export type CardsScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Cards'>,
  NativeStackScreenProps<KidsStackParamList>
>;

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
