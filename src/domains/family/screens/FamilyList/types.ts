import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/app/navigation/types';
import type { RegisteredChild } from '@/shared/services';

export interface FamilyListSkeletonProps {
  headerOffset: number;
}

export interface ChildAccordionCardProps {
  item: RegisteredChild;
  expanded: boolean;
  onToggle: (item: RegisteredChild) => void;
  onEdit: (item: RegisteredChild) => void;
  onRemove: (item: RegisteredChild) => void;
}

export type FamilyListScreenProps = NativeStackScreenProps<KidsStackParamList, 'FamilyList'>;

export type ListModal =
  | { type: 'pending'; child: RegisteredChild }
  | { type: 'confirmRemove'; child: RegisteredChild }
  | null;
