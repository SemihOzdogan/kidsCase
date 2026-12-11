import { sessionAsyncStorage } from '@/auth/sessionAsyncStorage';
import { formatDateTime } from '@/domains/transactions/lib/transactions';
import { getNotificationsMock } from '@/shared/mock-data/resolveTenantMocks';
import type { NotificationItem } from '@/shared/services/types';
import { createPersistedAppStore } from '@/shared/store/_infra/createAppStore';
import type {
  CreateNotificationInput,
  NotificationsDocument,
  NotificationsStore,
} from './types';

/** Logical key — physically prefixed with the logged-in tenant via sessionAsyncStorage. */
const STORAGE_KEY = 'notifications.db.v2';
const SCHEMA_VERSION = 2;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function seedDocument(): NotificationsDocument {
  return {
    notifications: clone(getNotificationsMock()),
  };
}

function isNotificationsDocument(
  value: unknown,
): value is NotificationsDocument {
  if (!value || typeof value !== 'object') {
    return false;
  }
  return Array.isArray((value as NotificationsDocument).notifications);
}

function sortNotifications(items: NotificationItem[]): NotificationItem[] {
  return [...items].sort((a, b) => {
    const left = a.createdAt ?? '';
    const right = b.createdAt ?? '';
    return right.localeCompare(left);
  });
}

export const useNotificationsStore = createPersistedAppStore<
  NotificationsStore,
  Pick<NotificationsStore, 'data'>
>(
  'notifications',
  (set, get) => ({
    data: seedDocument(),

    getNotifications: () =>
      sortNotifications(
        clone(get().data.notifications).map(item => ({
          ...item,
          formattedDate: item.createdAt
            ? formatDateTime(item.createdAt)
            : item.formattedDate,
        })),
      ),

    getNotificationsData: () => ({
      notifications: get().getNotifications(),
    }),

    createNotification: (input: CreateNotificationInput) => {
      const createdAt = new Date().toISOString();
      const item: NotificationItem = {
        id: `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        title: input.title,
        body: input.body,
        createdAt,
        formattedDate: formatDateTime(createdAt),
        read: false,
      };

      set(state => {
        state.data.notifications.unshift(item);
      });

      return item;
    },

    hasUnread: () => get().data.notifications.some(item => !item.read),

    markAllRead: () => {
      if (!get().data.notifications.some(item => !item.read)) {
        return;
      }
      set(state => {
        state.data.notifications.forEach(item => {
          item.read = true;
        });
      });
    },

    deleteNotification: id => {
      const exists = get().data.notifications.some(item => item.id === id);
      if (!exists) {
        return false;
      }
      set(state => {
        state.data.notifications = state.data.notifications.filter(
          item => item.id !== id,
        );
      });
      return true;
    },

    clearAll: () => {
      if (get().data.notifications.length === 0) {
        return;
      }
      set(state => {
        state.data.notifications = [];
      });
    },

    resetNotificationsState: async () => {
      set(state => {
        state.data = seedDocument();
      });
      await useNotificationsStore.persist.clearStorage();
    },
  }),
  {
    name: STORAGE_KEY,
    storage: sessionAsyncStorage,
    version: SCHEMA_VERSION,
    partialize: state => ({ data: state.data }),
    merge: (persisted, current) => {
      const incoming = persisted as Partial<NotificationsStore> | undefined;
      if (incoming?.data && isNotificationsDocument(incoming.data)) {
        return { ...current, data: incoming.data };
      }
      return current;
    },
  },
);
