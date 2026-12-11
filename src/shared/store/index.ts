export { hydrateStores } from './_infra/hydrateStores';

export { useChildrenStore } from '@/domains/family/store/store';
export {
  selectCanAddMoreChildren,
  selectChildrenData,
  selectChildrenRevision,
  selectFamilyScenario,
} from '@/domains/family/store/selectors';
export type { ChildrenStore } from '@/domains/family/store/types';

export { usePermissionsStore } from '@/domains/permissions/store/store';
export {
  selectChildPermissions,
  selectDefaultMonthlyLimit,
  selectPermissionsData,
} from '@/domains/permissions/store/selectors';
export type {
  PermissionFieldPatch,
  PermissionUpdatePayload,
  PermissionsStore,
} from '@/domains/permissions/store/types';

export { useNotificationsStore } from '@/domains/notifications/store/store';
export {
  selectHasUnread,
  selectNotifications,
  selectNotificationsRevision,
  sortNotificationsByDate,
} from '@/domains/notifications/store/selectors';
export type {
  CreateNotificationInput,
  NotificationsStore,
} from '@/domains/notifications/store/types';

export { useTransactionsStore } from '@/domains/transactions/store/store';
export { selectTransactionsRevision } from '@/domains/transactions/store/selectors';
export type {
  ParentActionDecision,
  TransactionsStore,
} from '@/domains/transactions/store/types';

export { useThemeStore } from './theme/store';
export { selectIsDark, selectThemeMode } from './theme/selectors';
export type { ThemeStore } from './theme/types';

export { useLocaleStore } from './locale/store';
export { selectLanguage } from './locale/selectors';
export type { LocaleStore } from './locale/types';



export {
  useAuthStore,
  selectAuthReady,
  selectAuthSession,
  selectAuthStatus,
  selectAuthTenant,
  selectAuthUser,
  selectIsSignedIn,
} from '@/auth';
export type { AuthStore, AuthUser, AuthSession, TenantContext } from '@/auth';
