import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { KidsStackParamList } from '@/app/navigation/types';
import type { NotificationItem } from '@/shared/services/types';

export interface NotificationRowProps {
  item: NotificationItem;
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  onDelete: (id: string) => void;
}

export type NotificationsScreenProps = NativeStackScreenProps<KidsStackParamList, 'Notifications'>;
