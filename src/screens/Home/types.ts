import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/navigation/types';

export type HomeScreenProps = NativeStackScreenProps<KidsStackParamList, 'Home'>;

export type CopiedField = 'kliq' | null;
