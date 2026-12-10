import type {
  NotificationItem,
  NotificationsData,
} from '@/services/types';

export interface CreateNotificationInput {
  title: string;
  body: string;
}

/** Runtime document — mock JSON has `notifications: []` (never[]), so widen here. */
export interface NotificationsDocument {
  notifications: NotificationItem[];
}

export interface NotificationsState {
  data: NotificationsDocument;
}
export interface NotificationsActions {
  getNotifications: () => NotificationItem[];
  getNotificationsData: () => NotificationsDocument;
  createNotification: (input: CreateNotificationInput) => NotificationItem;
  hasUnread: () => boolean;
  markAllRead: () => void;
  deleteNotification: (id: string) => boolean;
  clearAll: () => void;
  resetNotificationsState: () => Promise<void>;
}

export type NotificationsStore = NotificationsState & NotificationsActions;

export type { NotificationItem, NotificationsData };
