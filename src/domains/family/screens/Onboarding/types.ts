import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/app/navigation/types';

export interface OnboardingSkeletonProps {
  headerOffset: number;
}

export type OnboardingScreenProps = NativeStackScreenProps<KidsStackParamList, 'Onboarding'>;

export type TabKey = 'family' | 'shield';
