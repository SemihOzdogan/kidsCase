import type {
  NotificationItem,
  NotificationsData,
} from '../../services/types';

export type CreateNotificationInput = {
  title: string;
  body: string;
};

/** Runtime document — mock JSON has `notifications: []` (never[]), so widen here. */
export type NotificationsDocument = {
  notifications: NotificationItem[];
};

export type NotificationsState = {
  data: NotificationsDocument;
};
export type NotificationsActions = {
  getNotifications: () => NotificationItem[];
  getNotificationsData: () => NotificationsDocument;
  createNotification: (input: CreateNotificationInput) => NotificationItem;
  hasUnread: () => boolean;
  markAllRead: () => void;
  deleteNotification: (id: string) => boolean;
  clearAll: () => void;
  resetNotificationsState: () => Promise<void>;
};

export type NotificationsStore = NotificationsState & NotificationsActions;

export type { NotificationItem, NotificationsData };
