import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type {
  KidsStackParamList,
  MainTabParamList,
} from '@/app/navigation/types';

export type HomeScreenProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<KidsStackParamList>
>;

export type CopiedField = 'kliq' | 'iban' | null;
