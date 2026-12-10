export { hydrateStores } from './_infra/hydrateStores';

export { useChildrenStore } from './children/store';
export {
  selectCanAddMoreChildren,
  selectChildrenData,
  selectChildrenRevision,
  selectFamilyScenario,
} from './children/selectors';
export type { ChildrenStore } from './children/types';

export { usePermissionsStore } from './permissions/store';
export {
  selectChildPermissions,
  selectDefaultMonthlyLimit,
  selectPermissionsData,
} from './permissions/selectors';
export type {
  PermissionFieldPatch,
  PermissionUpdatePayload,
  PermissionsStore,
} from './permissions/types';

export { useNotificationsStore } from './notifications/store';
export {
  selectHasUnread,
  selectNotifications,
  selectNotificationsRevision,
  sortNotificationsByDate,
} from './notifications/selectors';
export type {
  CreateNotificationInput,
  NotificationsStore,
} from './notifications/types';

export { useThemeStore } from './theme/store';
export { selectIsDark, selectThemeMode } from './theme/selectors';
export type { ThemeStore } from './theme/types';

export { useLocaleStore } from './locale/store';
export { selectLanguage } from './locale/selectors';
export type { LocaleStore } from './locale/types';
