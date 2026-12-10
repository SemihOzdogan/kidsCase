import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/app/navigation/types';

export type AddChildScreenProps = NativeStackScreenProps<KidsStackParamList, 'AddChild'>;

export type FocusField = 'phone' | 'tckn' | null;

export type SuccessDestination = 'FamilyList' | 'Home';

export interface AddChildModal {
  type: 'SUCCESS' | 'ERROR';
  title: string;
  message: string;
  primaryButtonText: string;
  secondaryButtonText: string;
}
