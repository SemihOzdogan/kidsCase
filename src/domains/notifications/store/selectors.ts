import type { NotificationItem } from '@/shared/services/types';
import type { NotificationsStore } from './types';

/** Stable reference until the store mutates `data.notifications`. */
export const selectNotifications = (s: NotificationsStore) =>
  s.data.notifications;

export const selectHasUnread = (s: NotificationsStore) =>
  s.data.notifications.some(item => !item.read);

export const selectNotificationsRevision = (s: NotificationsStore) =>
  [
    s.data.notifications.length,
    s.data.notifications.filter(item => !item.read).length,
    s.data.notifications[0]?.id ?? '',
  ].join('|');

export function sortNotificationsByDate(
  items: NotificationItem[],
): NotificationItem[] {
  return [...items].sort((a, b) => {
    const left = a.createdAt ?? '';
    const right = b.createdAt ?? '';
    return right.localeCompare(left);
  });
}
