export type {
  AuthSession,
  AuthSessionPayload,
  AuthStatus,
  AuthUser,
  TenantContext,
} from '@/auth/types';

export { mockSignIn } from '@/auth/mockAuthApi';

export {
  DEMO_ACCOUNTS,
  DEFAULT_DEMO_ACCOUNT,
  findDemoAccountByEmail,
} from '@/auth/demoAccounts';
export type { DemoAccount } from '@/auth/demoAccounts';

export { useAuthStore } from '@/auth/store/store';
export {
  selectAuthReady,
  selectAuthSession,
  selectAuthStatus,
  selectAuthTenant,
  selectAuthUser,
  selectIsSignedIn,
} from '@/auth/store/selectors';
export type { AuthPersisted, AuthStore } from '@/auth/store/types';

export { AuthGate } from '@/auth/AuthGate';
export { SignInScreen } from '@/auth/screens/SignInScreen';

export {
  getSessionAccessTokenSync,
  getSessionTenantIdSync,
} from '@/auth/sessionRef';

export { sessionAsyncStorage } from '@/auth/sessionAsyncStorage';
export { buildSessionHeaders } from '@/auth/headers';
export { migrateLegacyDomainStorage } from '@/auth/migrateLegacyStorage';
